import HomeBanner from "../components/HomeBanner";
import HomeFeatures from "../components/HomeFeatures";
import HomeBlogs from "../components/HomeBlogs";
import HomeResources from "../components/HomeResources";
import HomeTestimonials from "../components/HomeTestimonials";
import Seo from "../components/Seo";
import { SITE_NAME, SITE_URL } from "../utils/constants";

import "../styles/home.scss";

const Home = () => (
  <div>
    <Seo
      description="Welcome to the epicenter of AI innovation. FutureTech AI News is your passport to a world where machines think, learn, and reshape the future."
      jsonLd={{
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE_NAME,
        url: SITE_URL,
      }}
    />
    <HomeBanner />
    <HomeFeatures />
    <HomeBlogs />
    <HomeResources />
    <HomeTestimonials />
  </div>
);

export default Home;
