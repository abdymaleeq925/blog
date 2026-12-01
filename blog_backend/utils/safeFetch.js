import dns from 'dns';
import http from 'http';
import https from 'https';
import net from 'net';

/**
 * Downloads a public URL while blocking SSRF:
 * - only http/https;
 * - every DNS answer is checked at connect time, so private, loopback and
 *   link-local addresses (including cloud metadata 169.254.169.254) are refused;
 * - redirects are followed manually and re-checked;
 * - the body is capped at `maxBytes`.
 */

const blockList = new net.BlockList();
[
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['224.0.0.0', 4],
  ['240.0.0.0', 4],
].forEach(([address, prefix]) => blockList.addSubnet(address, prefix, 'ipv4'));
[
  ['::', 128],
  ['::1', 128],
  ['fc00::', 7],
  ['fe80::', 10],
  ['ff00::', 8],
].forEach(([address, prefix]) => blockList.addSubnet(address, prefix, 'ipv6'));

export const isPrivateAddress = (address) => {
  const mapped = address.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  if (mapped) return blockList.check(mapped[1], 'ipv4');
  const family = net.isIPv6(address) ? 'ipv6' : 'ipv4';
  return blockList.check(address, family);
};

const safeLookup = (hostname, options, callback) => {
  dns.lookup(hostname, { ...options, all: true }, (error, addresses) => {
    if (error) return callback(error);
    const list = Array.isArray(addresses) ? addresses : [{ address: addresses, family: options.family }];
    const blocked = list.find(({ address }) => isPrivateAddress(address));
    if (blocked || !list.length) {
      const err = new Error('Destination address is not allowed');
      err.code = 'EBLOCKED';
      return callback(err);
    }
    if (options.all) return callback(null, list);
    return callback(null, list[0].address, list[0].family);
  });
};

export class FetchError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

const requestOnce = (url, { headers, timeoutMs, maxBytes }) =>
  new Promise((resolve, reject) => {
    const client = url.protocol === 'https:' ? https : http;
    const req = client.get(url, { headers, lookup: safeLookup, timeout: timeoutMs }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        res.resume();
        return resolve({ redirect: new URL(res.headers.location, url) });
      }
      if (res.statusCode !== 200) {
        res.resume();
        return reject(new FetchError(`Source responded with ${res.statusCode}`, 502));
      }
      const declared = Number(res.headers['content-length']);
      if (declared && declared > maxBytes) {
        res.destroy();
        return reject(new FetchError('File is too large', 413));
      }
      const chunks = [];
      let total = 0;
      res.on('data', (chunk) => {
        total += chunk.length;
        if (total > maxBytes) {
          res.destroy();
          reject(new FetchError('File is too large', 413));
          return;
        }
        chunks.push(chunk);
      });
      res.on('end', () => resolve({ body: Buffer.concat(chunks), headers: res.headers }));
      res.on('error', reject);
      return undefined;
    });
    req.on('timeout', () => req.destroy(new FetchError('Timeout fetching file', 504)));
    req.on('error', (error) => {
      if (error.code === 'EBLOCKED') return reject(new FetchError(error.message, 400));
      return reject(error instanceof FetchError ? error : new FetchError('Fetch failed', 502));
    });
  });

export const safeFetch = async (rawUrl, { headers = {}, timeoutMs = 20000, maxBytes = 20 * 1024 * 1024, maxRedirects = 5 } = {}) => {
  let url;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new FetchError('Invalid URL', 400);
  }

  for (let i = 0; i <= maxRedirects; i += 1) {
    if (!['http:', 'https:'].includes(url.protocol)) {
      throw new FetchError('Only http and https URLs are allowed', 400);
    }
    if (net.isIP(url.hostname.replace(/^\[|\]$/g, '')) && isPrivateAddress(url.hostname.replace(/^\[|\]$/g, ''))) {
      throw new FetchError('Destination address is not allowed', 400);
    }
    // eslint-disable-next-line no-await-in-loop
    const result = await requestOnce(url, { headers, timeoutMs, maxBytes });
    if (!result.redirect) return result;
    url = result.redirect;
  }
  throw new FetchError('Too many redirects', 502);
};
