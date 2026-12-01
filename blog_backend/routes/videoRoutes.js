import { Router } from 'express';

import { env } from '../config/env.js';

/**
 * YouTube requests go through the backend, so the API key stays in the
 * server .env and never reaches the browser. Results are cached in memory
 * for 6 hours, which also keeps the YouTube quota usage low.
 */

const YOUTUBE_BASE_URL = 'https://www.googleapis.com/youtube/v3';
const CACHE_DURATION = 6 * 60 * 60 * 1000;
const QUERY = 'AI Quantum Computing Space Exploration Biotechnology Renewable Energy Healthcare';

let cache = { timestamp: 0, data: null };

const parseISODuration = (duration = '') => {
  const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const [, hours, minutes, seconds] = match;
  return Number(hours || 0) * 3600 + Number(minutes || 0) * 60 + Number(seconds || 0);
};

export const formatDuration = (totalSeconds) => {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
};

export const toVideo = (video) => {
  const tags = video.snippet?.tags || [];
  return {
    id: video.id,
    title: video.snippet?.title,
    author: video.snippet?.channelTitle,
    thumbnail: video.snippet?.thumbnails?.high?.url,
    description: video.snippet?.localized?.description || video.snippet?.description || '',
    duration: formatDuration(parseISODuration(video.contentDetails?.duration)),
    views: video.statistics?.viewCount,
    date: video.snippet?.publishedAt,
    tag: tags[0] || 'AI',
    link: `https://www.youtube.com/watch?v=${video.id}`,
  };
};

const fetchJson = async (url) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`YouTube responded with ${response.status}`);
  return response.json();
};

const loadVideos = async () => {
  const key = env.youtubeApiKey;
  const search = (order, maxResults) =>
    `${YOUTUBE_BASE_URL}/search?part=id&q=${encodeURIComponent(QUERY)}&type=video&videoDuration=medium&order=${order}&maxResults=${maxResults}&key=${key}`;

  const [fresh, relevant] = await Promise.all([fetchJson(search('date', 2)), fetchJson(search('relevance', 30))]);
  const ids = [...new Set([...(fresh.items || []), ...(relevant.items || [])].map((item) => item.id?.videoId).filter(Boolean))];
  if (!ids.length) return [];

  const details = await fetchJson(
    `${YOUTUBE_BASE_URL}/videos?part=snippet,contentDetails,statistics&id=${ids.join(',')}&key=${key}`
  );
  return (details.items || []).map(toVideo);
};

const router = Router();

router.get('/videos', async (req, res) => {
  if (cache.data && Date.now() - cache.timestamp < CACHE_DURATION) {
    return res.json({ videos: cache.data });
  }
  if (!env.youtubeApiKey) {
    return res.status(503).json({ message: 'Videos are temporarily unavailable' });
  }
  try {
    const videos = await loadVideos();
    cache = { timestamp: Date.now(), data: videos };
    return res.json({ videos });
  } catch (error) {
    console.error('[Videos] fetch failed:', error.message);
    if (cache.data) return res.json({ videos: cache.data });
    return res.status(502).json({ message: 'Failed to load videos' });
  }
});

export default router;
