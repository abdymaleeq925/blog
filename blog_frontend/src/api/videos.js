import { API_URL } from '../utils/constants';

/**
 * Videos come from our backend, which calls YouTube with the API key
 * stored in the server .env (the key never reaches the browser).
 */
export async function fetchAIVideos() {
  const response = await fetch(`${API_URL}/videos`);
  if (!response.ok) {
    throw new Error('Videos are temporarily unavailable');
  }
  const { videos = [] } = await response.json();
  return videos;
}
