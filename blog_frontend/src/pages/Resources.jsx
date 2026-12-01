import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Document, Page, pdfjs } from 'react-pdf';

import { FaFilePdf } from "react-icons/fa";


import '../styles/resources.scss';
import Title from '../components/Title';
import Pager from '../components/Pager';
import Seo from '../components/Seo';
import { fetchAIResources } from '../api/resources';
import { API_URL } from '../utils/constants';

import videoIconOne from '../assets/icons/videoIconOne.svg';
import videoIconTwo from '../assets/icons/videoIconTwo.svg';
import ResourceLink from '../components/ResourceLink';
import PostSkeleton from '../components/Skeleton';

// Bundle the PDF.js worker with the app instead of loading it from a third-party CDN.
pdfjs.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url).toString();

const POSTS_PER_PAGE = 6;

export const getPdfProxyUrl = (url) => (url ? `${API_URL}/proxy/pdf?url=${encodeURIComponent(url)}` : null);

const resourceSummary = (resource) => [resource?.tag, resource?.year].filter((part) => part && part !== 'N/A').join(' · ');

const formatDate = (value) =>
    value ? new Date(value).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '—';

const Resources = () => {

    const [searchParams] = useSearchParams();
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);

    const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || "Whitepapers");

    const categories = useMemo(() => {
        const cats = [...new Set(resources.map(r => r.category))];
        return cats.length ? cats : ['Whitepapers', 'Reports', 'Ebooks'];
    }, [resources]);

    useEffect(() => {
        if (!categories.includes(activeCategory) && categories.length > 0) {
            setActiveCategory(categories[0]);
        }
    }, [categories, activeCategory]);

    useEffect(() => {
        let mounted = true;
        const loadData = async () => {
            try {
                const data = await fetchAIResources();

                if (mounted) setResources(data);
            } catch {
                if (mounted) setError('Could not load resources. Please try again later.');
            } finally {
                if (mounted) setLoading(false);
            }
        };
        loadData();
        return () => { mounted = false; };
    }, []);

    const filtered = useMemo(
        () => resources.filter((r) => r.category === activeCategory),
        [resources, activeCategory]
    );
    const [featured1, featured2] = filtered;

    // "Other resources" = the active category without the two featured items.
    const otherResources = filtered.slice(2);
    const totalPages = Math.max(1, Math.ceil(otherResources.length / POSTS_PER_PAGE));
    const currentData = otherResources.slice((currentPage - 1) * POSTS_PER_PAGE, currentPage * POSTS_PER_PAGE);

    const changeCategory = (category) => {
        setActiveCategory(category);
        setCurrentPage(1);
    };

    if (error) {
        return <ErrorState message={error} />;
    }

    return (
        <div className='resources'>
            <Seo
                title="Resources"
                description="Whitepapers, reports and ebooks about artificial intelligence and machine learning, with PDF previews."
            />
            <div className="resources__banner">
                <div className="top-block">
                    <div className="banner">
                        <h1>Unlock a World of <span className="visually-hidden">Knowledge</span></h1>
                        <div className="subbanner">
                            <p className="banner-heading" aria-hidden="true">Knowledge</p>
                            <p>Dive deep into the AI universe with our collection of insightful podcasts. Explore the latest trends, breakthroughs, and discussions on artificial intelligence. Whether you're an enthusiast or a professional, our AI podcasts offer a gateway to knowledge and innovation.</p>
                        </div>
                    </div>
                </div>
                <div className="bottom-block">
                    <div className="block">
                        <p className="block-heading">300<span>+</span></p>
                        <p className="block-parapgraph">Resources available</p>
                    </div>
                    <div className="block">
                        <p className="block-heading">12k<span>+</span></p>
                        <p className="block-parapgraph">Total downloads</p>
                    </div>
                    <div className="block">
                        <p className="block-heading">10k<span>+</span></p>
                        <p className="block-parapgraph">Active users</p>
                    </div>
                    <div className="block">
                        <p className="block-heading">100<span>+</span></p>
                        <p className="block-parapgraph">Countries Accesses Our Content</p>
                    </div>
                </div>
            </div>
            <Title tag="Dive into the Details" title="In-Depth Reports and Analysis" buttons={categories} activeCategory={activeCategory} onCategoryChange={changeCategory} />
            {loading ? (<PostSkeleton variant="recent-resources" />) : (
                <div className='recent-resources'>
                    <div className="recent-resources-title-1">
                        <div className="recent-resources-title-container">
                            <img src={videoIconOne} alt="" />
                            <div className="recent-resources-title-content">
                                <h4 className='recent-resources-heading'>{featured1?.category}</h4>
                                <p className='recent-resources-paragraph'>{resourceSummary(featured1)}</p>
                            </div>
                        </div>
                        <ResourceLink resource={featured1} />
                    </div>
                    <div className="recent-resources-description-1">
                        {featured1 && (
                            <div className="pdf-preview">
                                <Document
                                    file={getPdfProxyUrl(featured1.link)}
                                    loading={<FaFilePdf size={150} color='var(--avatar-icon-color)' />}
                                    error={<FaFilePdf size={150} color='var(--avatar-icon-color)' />}
                                    noData={<FaFilePdf size={150} color='var(--avatar-icon-color)' />}
                                >
                                    <Page
                                        pageNumber={1}
                                        renderTextLayer={false}
                                        renderAnnotationLayer={false}
                                        renderMode="canvas"
                                        scale={1.1}
                                        width={352}
                                        height={455}
                                    />
                                </Document>
                            </div>
                        )}
                        <div className="recent-resources-description-info-1">
                            <p className="recent-resources-description-heading-1">{featured1?.title}</p>
                            <p className="recent-resources-description-text-1">{featured1?.description}</p>
                        </div>
                        <div className="recent-resources-description-info-2">
                            <div className="recent-resources-total">
                                <p className="recent-resources-description-heading-2">Published Date</p>
                                <p className="recent-resources-description-text-2">{formatDate(featured1?.publishedAt)}</p>
                            </div>
                            <div className="recent-resources-total">
                                <p className="recent-resources-description-heading-2">Category</p>
                                <p className="recent-resources-description-text-2">{featured1?.tag}</p>
                            </div>
                            <div className="recent-resources-total">
                                <p className="recent-resources-description-heading-2">Author</p>
                                <p className="recent-resources-description-text-2">{featured1?.author?.split(",").slice(0, 3).join(",")}</p>
                            </div>

                        </div>

                    </div>

                    <div className="recent-resources-title-2">
                        <div className="recent-resources-title-container">
                            <img src={videoIconTwo} alt="" />
                            <div className="recent-resources-title-content">
                                <h4 className='recent-resources-heading'>{featured2?.category}</h4>
                                <p className='recent-resources-paragraph'>{resourceSummary(featured2)}</p>
                            </div>
                        </div>
                        <ResourceLink resource={featured2} />
                    </div>
                    <div className="recent-resources-description-2">
                        {featured2 && (
                            <div className="pdf-preview">
                                <Document
                                    file={getPdfProxyUrl(featured2.link)}
                                    loading={<FaFilePdf size={150} color='var(--avatar-icon-color)' />}
                                    error={<FaFilePdf size={150} color='var(--avatar-icon-color)' />}
                                    noData={<FaFilePdf size={150} color='var(--avatar-icon-color)' />}
                                >
                                    <Page
                                        pageNumber={1}
                                        renderTextLayer={false}
                                        renderAnnotationLayer={false}
                                        renderMode="canvas"
                                        scale={1.1}
                                        width={352}
                                        height={455}
                                    />
                                </Document>
                            </div>
                        )}
                        <div className="recent-resources-description-info-1">
                            <p className="recent-resources-description-heading-1">{featured2?.title}</p>
                            <p className="recent-resources-description-text-1">{featured2?.description}</p>
                        </div>
                        <div className="recent-resources-description-info-2">
                            <div className="recent-resources-total">
                                <p className="recent-resources-description-heading-2">Published Date</p>
                                <p className="recent-resources-description-text-2">{formatDate(featured2?.publishedAt)}</p>
                            </div>
                            <div className="recent-resources-total">
                                <p className="recent-resources-description-heading-2">Category</p>
                                <p className="recent-resources-description-text-2">{featured2?.tag}</p>
                            </div>
                            <div className="recent-resources-total">
                                <p className="recent-resources-description-heading-2">Author</p>
                                <p className="recent-resources-description-text-2">{featured2?.author?.split(",").slice(0, 3).join(",")}</p>
                            </div>

                        </div>
                    </div>

                </div>
            )}

            <Title
                tag="Stay Informed with Relevant Content"
                title="Other resources"
            />
            {
                loading ? (<PostSkeleton variant="other-resources" />) : (
                    <div className="other-resources">
                        {currentData.length === 0 && <p className="resources-empty">No other resources in this category yet.</p>}
                        {currentData.map((resource) => (
                            <div className="other-resources-description" key={resource?.id}>
                                <div className="pdf-mini-preview">
                                    <Document
                                        file={getPdfProxyUrl(resource.link)}
                                        loading={<FaFilePdf size={50} color='var(--avatar-icon-color)' />}
                                        error={<FaFilePdf size={50} color='var(--avatar-icon-color)' />}
                                        noData={<FaFilePdf size={50} color='var(--avatar-icon-color)' />}>
                                        <Page
                                            pageNumber={1}
                                            renderTextLayer={false}
                                            renderAnnotationLayer={false}
                                            scale={0.6}
                                            width={180}
                                        />
                                    </Document>
                                </div>
                                <div className="other-resources-description-info">
                                    <p className="other-resources-description-heading">{resource?.title}</p>
                                    <p className="other-resources-description-text">{resource?.description ? resource?.description : "No description"}</p>
                                </div>
                                <ResourceLink resource={resource} />

                            </div>
                        ))}
                    </div>
                )
            }
            <Pager currentPage={currentPage} totalPages={totalPages} onChange={setCurrentPage} />
        </div>
    )
}

export default Resources

const ErrorState = ({ message }) => (
    <div className="resources-error-container">
        <div className="error-content">
            <div className="icon-stack">
                <FaFilePdf className="pdf-base" />
                <div className="error-badge">!</div>
            </div>
            <h1>Oops! Something went wrong</h1>
            <p>{message}</p>
            <button type="button" onClick={() => window.location.reload()} className="retry-button">
                Try Again
            </button>
        </div>
    </div>
);