import { useSelector } from 'react-redux';

import { useGetPostsQuery } from '../services/postsApi';
import PostItem from '../components/PostItem';
import HomeBlogs from '../components/HomeBlogs';
import VideoPack from '../components/VideoPack';
import Seo from '../components/Seo';
import { Button } from '../components/ui/Button';

import '../styles/posts.scss';

/**
 * Splits posts (oldest → newest, as the API returns them) into the newest post
 * and the rest, newest first. The latest post is not repeated in the list.
 */
export const splitLatest = (posts = []) => {
  if (!posts.length) return { latest: null, rest: [] };
  const newestFirst = [...posts].reverse();
  return { latest: newestFirst[0], rest: newestFirst.slice(1) };
};

const Posts = () => {
  const { data, isFetching, isError, refetch } = useGetPostsQuery();
  const userId = useSelector((state) => state?.auth?.data?._id);
  const { latest, rest } = splitLatest(data?.posts);

  return (
    <div className='posts'>
      <Seo
        title="Posts"
        description="Explore published posts from our users: news on the most significant events, trends and stories in technology."
      />
      <div className="posts__title">
        <div className="container">
          <div className="banner">
            <h1>Today's Headlines: Stay <span className="visually-hidden">Informed</span></h1>
            <div className="subbanner">
              <p className="banner-heading" aria-hidden="true">Informed</p>
              <p>Explore published posts from our users. We bring you interesting news on the most significant events, trends, and stories. Discover the world through our news coverage.</p>
            </div>
          </div>
        </div>
      </div>
      {isFetching ? (
        <>
          <div className="posts__recent">
            <h2 className='posts__recent-title'>Latest post</h2>
            <PostItem isLoading />
          </div>
          <h2 className='posts__list-title'>Slide for more posts</h2>
          <div className="posts__list">
            {[...Array(3)].map((_, i) => (
              <PostItem key={i} type="list" isLoading />
            ))}
          </div>
        </>
      ) : isError ? (
        <div className="error-state" role="alert">
          <h2>Could not load posts</h2>
          <Button btnName="Try again" onClick={refetch} />
        </div>
      ) : latest ? (
        <>
          <div className="posts__recent">
            <h2 className='posts__recent-title'>Latest post</h2>
            <PostItem type="recent" post={latest} userId={userId} />
          </div>
          {rest.length > 0 && (
            <>
              <h2 className='posts__list-title'>Slide for more posts</h2>
              <div className="posts__list">
                {rest.map((post) => (
                  <PostItem key={post._id} type="list" post={post} userId={userId} />
                ))}
              </div>
            </>
          )}
        </>
      ) : (
        <p className='posts-empty'>No posts available yet.</p>
      )}
      <HomeBlogs />
      <VideoPack />
    </div>
  )
}

export default Posts
