// v2: items now include `url` and `hasPdf`; older cached items are ignored.
const CACHE_KEY = 'ai_resources_cache_v2';
const LEGACY_CACHE_KEY = 'ai_resources_cache';
const CACHE_DURATION = 6 * 60 * 60 * 1000;

const OPENALEX_API = new URL('https://api.openalex.org/works');
OPENALEX_API.searchParams.set('search', 'artificial intelligence machine learning LLM');
// OpenAlex work types: https://api.openalex.org/types ("proceedings-article" is no longer accepted)
OPENALEX_API.searchParams.set('filter', 'type:report|book|conference-paper');
OPENALEX_API.searchParams.set('sort', 'publication_date:desc');
OPENALEX_API.searchParams.set('per-page', '83');

/** Best link to open: direct PDF → open-access copy → publisher page → DOI → OpenAlex record. */
export const pickResourceUrl = (item) =>
    item.primary_location?.pdf_url ||
    item.open_access?.oa_url ||
    item.primary_location?.landing_page_url ||
    item.doi ||
    item.id;

export async function fetchAIResources() {
    localStorage.removeItem(LEGACY_CACHE_KEY);
    const cached = localStorage.getItem(CACHE_KEY);

    if (cached) {
        try {
            const { timestamp, data } = JSON.parse(cached);
            if (Date.now() - timestamp < CACHE_DURATION) {
                return data;
            }
        } catch {
            localStorage.removeItem(CACHE_KEY);
        }
    }

    try {
        const res = await fetch(OPENALEX_API);
        if (!res.ok) throw new Error(`OpenAlex: ${res.status}`);

        const { results = [] } = await res.json();

        const resources = results
            .map((item) => {
                const abstract = item.abstract_inverted_index
                    ? Object.keys(item.abstract_inverted_index).join(' ')
                    : '';

                let category = 'Reports';
                if (item.type === 'book') category = 'Ebooks';
                if (item.type === 'report') category = 'Whitepapers';

                return {
                    id: item.id,
                    title: item.title || 'Untitled',
                    author: item.authorships?.map(a => a.author.display_name).filter(Boolean).join(', ') || 'Unknown',
                    description: abstract.slice(0, 480) + (abstract.length > 480 ? '...' : ''),
                    publishedAt: item.publication_date || null,
                    year: item.publication_year?.toString() || 'N/A',
                    link: item.primary_location?.pdf_url,
                    url: pickResourceUrl(item),
                    hasPdf: Boolean(item.primary_location?.pdf_url),
                    category,
                    tag: item.keywords && item.keywords.length > 0
                        ? item.keywords.reduce((prev, curr) => (prev.score > curr.score ? prev : curr)).display_name
                        : 'General'
                };
            })
            .filter(Boolean);

        localStorage.setItem(
            CACHE_KEY,
            JSON.stringify({ timestamp: Date.now(), data: resources })
        );

        return resources;
    } catch (err) {
        console.error('Failed to fetch AI resources:', err);
        if (cached) {
            try {
                return JSON.parse(cached).data;
            } catch {
                return [];
            }
        }
        return [];
    }
}