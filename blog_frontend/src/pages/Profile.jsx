import { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';

import { useGetPostsQuery } from '../services/postsApi';
import { useGetUserQuery } from '../services/authApi';
import { logOut } from '../redux/authActions';
import Title from '../components/Title';
import PostItem from '../components/PostItem';
import Seo from '../components/Seo';
import Loader from '../components/Loader';
import { Button } from '../components/ui/Button';
import { API_URL } from '../utils/constants';

import '../styles/profile.scss';

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : null;

const Profile = () => {
  const { userId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const me = useSelector((state) => state.auth.data);
  const isOwnProfile = Boolean(me?._id) && me._id === userId;

  const { data: publicUser, isLoading: isUserLoading, isError: isUserError } = useGetUserQuery(userId, {
    skip: isOwnProfile,
  });
  const { data, isFetching } = useGetPostsQuery();

  const profile = isOwnProfile ? me : publicUser;
  const postList = useMemo(
    () => (data?.posts || []).filter((post) => post.user?._id === userId).reverse(),
    [data?.posts, userId]
  );

  const handleLogOut = () => {
    dispatch(logOut());
    navigate('/');
  };

  if (!isOwnProfile && isUserLoading) return <Loader label="Loading profile…" />;

  if (!profile || isUserError) {
    return (
      <div className="error-state" role="alert">
        <Seo title="User not found" noindex />
        <h1>User not found</h1>
        <Button btnName="Go to posts" onClick={() => navigate('/posts')} />
      </div>
    );
  }

  const registeredAt = formatDate(profile.createdAt);

  return (
    <div className='profile'>
      <Seo title={profile.fullName} description={`Posts by ${profile.fullName} on FutureTech Blog`} noindex={isOwnProfile} />
      <Title tag={isOwnProfile ? "All you need about your profile" : "Author"} title="Profile" />
      <div className="container">
        <div className="profile__wrapper">
          {profile.avatarUrl ? (
            <img src={`${API_URL}${profile.avatarUrl}`} alt="" />
          ) : (
            <div className="profile__avatar-placeholder" aria-hidden="true">
              {profile.fullName?.charAt(0)?.toUpperCase() || '?'}
            </div>
          )}
          <h1>{profile.fullName}</h1>
          {registeredAt && <p>Registration date: {registeredAt}</p>}
          {isOwnProfile && <Button btnName='Log Out' onClick={handleLogOut} isYellow />}
        </div>
        <h2 className="profile__posts__title">{isOwnProfile ? 'My posts' : 'All posts'}</h2>
        <div className="profile__posts__wrapper">
          {isFetching
            ? [...Array(3)].map((_, index) => <PostItem isLoading key={index} type="list" />)
            : postList.map((post) => (
                <PostItem key={post._id} type='list' isLoading={false} post={post} userId={me?._id} />
              ))}
          {!isFetching && postList.length === 0 && (
            <p className="posts-empty">
              {isOwnProfile ? "You haven't published any posts yet." : 'No posts yet.'}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default Profile
