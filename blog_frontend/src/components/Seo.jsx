import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

import { SITE_NAME, SITE_URL } from '../utils/constants';

const DEFAULT_DESCRIPTION =
  'FutureTech AI News is your passport to a world where machines think, learn, and reshape the future.';

/**
 * Per-page title, description, canonical URL, Open Graph / Twitter tags
 * and optional JSON-LD structured data.
 */
const Seo = ({ title, description = DEFAULT_DESCRIPTION, image, type = 'website', noindex = false, jsonLd }) => {
  const { pathname } = useLocation();
  const fullTitle = title ? `${title} | ${SITE_NAME}` : `${SITE_NAME} | AI News & Insights`;
  const url = `${SITE_URL}${pathname}`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex" />}

      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:type" content={type} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      {image && <meta property="og:image" content={image} />}

      <meta name="twitter:card" content={image ? 'summary_large_image' : 'summary'} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      {image && <meta name="twitter:image" content={image} />}

      {jsonLd && <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>}
    </Helmet>
  );
};

export default Seo;
