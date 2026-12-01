import { useEffect, useState } from 'react';

import { Rating } from '@mui/material';
import { Star, StarBorder } from '@mui/icons-material';

import { fetchAIVideos } from '../api/videos';
import { Button } from '../components/ui/Button';
import Title from '../components/Title';
import Pager from '../components/Pager';
import Seo from '../components/Seo';
import Loader from '../components/Loader';

import videoIconOne from '../assets/icons/videoIconOne.svg';
import videoIconTwo from '../assets/icons/videoIconTwo.svg';
import exploreIcon from '../assets/icons/exploreIcon.svg';
import '../styles/videos.scss';

const POSTS_PER_PAGE = 6;

const formatDate = (value) =>
    value ? new Date(value).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : '—';

const openVideo = (link) => window.open(link, '_blank', 'noopener');

const FeaturedVideo = ({ video, icon, index }) => (
    <>
        <div className={`recent-videos-title-${index}`}>
            <div className="recent-videos-title-container">
                <img src={icon} alt="" />
                <div className="recent-videos-title-content">
                    <h3 className='recent-videos-heading'>{video.tag}</h3>
                    <div className="rating-wrapper">
                        <Rating
                            name={`rating-${index}`}
                            value={5}
                            icon={<Star fontSize="inherit" />}
                            emptyIcon={<StarBorder fontSize="inherit" />}
                            readOnly
                        />
                    </div>
                </div>
            </div>
            <div className="recent-videos-title-downloads">
                <div className="recent-videos-content">
                    <p className='recent-videos-heading'>Host</p>
                    <p className='recent-videos-text'>{video.author}</p>
                </div>
                <Button onClick={() => openVideo(video.link)} btnName="Watch Video" btnIcon={exploreIcon} />
            </div>
        </div>
        <div className={`recent-videos-description-${index}`}>
            <img src={video.thumbnail} alt={`Preview of "${video.title}"`} loading={index === 1 ? 'eager' : 'lazy'} />
            <div className="recent-videos-description-info-1">
                <p className="recent-videos-description-heading-1">{video.title}</p>
                <p className="recent-videos-description-text-1">{video.description}</p>
            </div>
            <div className="recent-videos-description-info-2">
                <div className="recent-videos-total">
                    <p className="recent-videos-description-heading-2">Total Views</p>
                    <p className="recent-videos-description-text-2">{Number(video.views || 0).toLocaleString('en-US')}</p>
                </div>
                <div className="recent-videos-total">
                    <p className="recent-videos-description-heading-2">Video Length</p>
                    <p className="recent-videos-description-text-2">{video.duration}</p>
                </div>
                <div className="recent-videos-total">
                    <p className="recent-videos-description-heading-2">Published Date</p>
                    <p className="recent-videos-description-text-2">{formatDate(video.date)}</p>
                </div>
            </div>
        </div>
    </>
);

const Videos = () => {
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);

    useEffect(() => {
        let mounted = true;
        fetchAIVideos()
            .then((data) => mounted && setVideos(Array.isArray(data) ? data : []))
            .catch((err) => mounted && setError(err.message))
            .finally(() => mounted && setLoading(false));
        return () => {
            mounted = false;
        };
    }, []);

    const [first, second, ...others] = videos;
    const totalPages = Math.max(1, Math.ceil(others.length / POSTS_PER_PAGE));
    const currentData = others.slice((currentPage - 1) * POSTS_PER_PAGE, currentPage * POSTS_PER_PAGE);

    return (
        <div className='videos'>
            <Seo
                title="Videos"
                description="Curated videos about AI, quantum computing, biotechnology, renewable energy and healthcare."
            />
            <div className="videos__title">
                <div className="container">
                    <div className="banner">
                        <h1>Unlock the World of Artificial Intelligence <span className="visually-hidden">through Videos</span></h1>
                        <div className="subbanner">
                            <p className="banner-heading" aria-hidden="true">through Videos</p>
                            <p>Dive deep into the AI universe with our collection of insightful videos. Explore the latest trends, breakthroughs, and discussions on artificial intelligence. Whether you're an enthusiast or a professional, these videos offer a gateway to knowledge and innovation.</p>
                        </div>
                    </div>
                </div>
            </div>

            {loading && <Loader label="Loading videos…" />}

            {!loading && error && (
                <div className="error-state" role="alert">
                    <h2>Videos are temporarily unavailable</h2>
                    <p>Please try again later.</p>
                </div>
            )}

            {!loading && !error && videos.length === 0 && (
                <div className="error-state">
                    <h2>No videos yet</h2>
                </div>
            )}

            {!loading && !error && first && (
                <>
                    <div className='recent-videos'>
                        <FeaturedVideo video={first} icon={videoIconOne} index={1} />
                        {second && <FeaturedVideo video={second} icon={videoIconTwo} index={2} />}
                    </div>
                    {others.length > 0 && (
                        <>
                            <Title tag="Stay Informed with Relevant Content" title="Other Videos" />
                            <div className="other-videos">
                                {currentData.map((video) => (
                                    <div className="other-videos-description" key={video.id}>
                                        <img className='other-videos-thumbnail' src={video.thumbnail} alt="" loading="lazy" />
                                        <div className="other-videos-description-info">
                                            <p className="other-videos-description-heading">{video.title}</p>
                                            <p className="other-videos-description-text">{video.description}</p>
                                        </div>
                                        <Button onClick={() => openVideo(video.link)} btnName="Watch Video" btnIcon={exploreIcon} />
                                    </div>
                                ))}
                            </div>
                            <Pager currentPage={currentPage} totalPages={totalPages} onChange={setCurrentPage} />
                        </>
                    )}
                </>
            )}
        </div>
    )
}

export default Videos
