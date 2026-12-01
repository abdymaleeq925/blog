import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, Suspense, lazy } from 'react';
import { useDispatch } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { setAuthState, setLogOut } from './redux/authSlice.js';
import { logOut } from './redux/authActions.js';
import { useGetProfileQuery } from './services/authApi.js';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import Loader from './components/Loader.jsx';
import RequireAuth from './components/RequireAuth.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';

import './styles/index.scss';

const Home = lazy(() => import('./pages/Home.jsx'));
const PostDetail = lazy(() => import('./pages/PostDetail.jsx'));
const Posts = lazy(() => import('./pages/Posts.jsx'));
const Profile = lazy(() => import('./pages/Profile.jsx'));
const Registration = lazy(() => import('./pages/Registration.jsx'));
const FourOFour = lazy(() => import('./pages/FourOFour.jsx'));
const CreatePost = lazy(() => import('./pages/CreatePost/CreatePost.jsx'));
const Videos = lazy(() => import('./pages/Videos.jsx'));
const Contacts = lazy(() => import('./pages/Contacts.jsx'));
const Resources = lazy(() => import('./pages/Resources.jsx'));

function App() {
  const { pathname, hash } = useLocation();
  const isAuthPage = pathname === '/profile/registration';

  const dispatch = useDispatch();
  const token = window.localStorage.getItem('token');
  const { data: profileData, isSuccess, isError } = useGetProfileQuery(undefined, { skip: !token });

  useEffect(() => {
    if (!token) {
      dispatch(setLogOut());
    } else if (isSuccess && profileData) {
      dispatch(setAuthState({ isLoggedIn: true, data: profileData }));
    } else if (isError) {
      dispatch(logOut());
    }
  }, [token, isSuccess, isError, profileData, dispatch]);

  useEffect(() => {
    if (!hash) {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
      return undefined;
    }
    // Pages are lazy-loaded, so wait until the target section is rendered.
    let attempts = 0;
    const timer = setInterval(() => {
      const target = document.getElementById(hash.slice(1));
      attempts += 1;
      if (target || attempts > 20) {
        clearInterval(timer);
        target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
    return () => clearInterval(timer);
  }, [pathname, hash]);

  return (
    <div className="App">
      <a className="skip-link" href="#main-content">Skip to content</a>
      {!isAuthPage && <Header />}
      <ToastContainer hideProgressBar position="bottom-center" newestOnTop limit={1} />
      <main id="main-content">
        <ErrorBoundary resetKey={pathname}>
        <Suspense fallback={<Loader />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/create-post" element={<RequireAuth><CreatePost /></RequireAuth>} />
            <Route path="/posts/edit/:id" element={<RequireAuth><CreatePost /></RequireAuth>} />
            <Route path="/posts/post-detail/:postId" element={<PostDetail />} />
            <Route path="/posts" element={<Posts />} />
            <Route path="/videos" element={<Videos />} />
            <Route path="/profile/registration" element={<Registration />} />
            <Route path="/profile/:userId" element={<Profile />} />
            <Route path="/contact-us" element={<Contacts />} />
            <Route path="/resources" element={<Resources />} />
            <Route path="*" element={<FourOFour />} />
          </Routes>
        </Suspense>
        </ErrorBoundary>
      </main>
      {!isAuthPage && <Footer />}
    </div>
  );
}

export default App;
