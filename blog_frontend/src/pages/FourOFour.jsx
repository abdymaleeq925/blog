import { useNavigate } from 'react-router-dom';

import Seo from '../components/Seo';
import { Button } from '../components/ui/Button';

import '../styles/FourOFour.scss';

const FourOFour = () => {
  const navigate = useNavigate();

  return (
    <section className="page_404">
      <Seo title="Page not found" noindex />
      <div className="container">
        <div className="four_zero_four_bg">
          <h1 className="text-center">
            404 <span className="visually-hidden">— page not found</span>
          </h1>
        </div>
        <div className="contant_box_404">
          <h2>Looks like you're lost</h2>
          <p>The page you are looking for is not available.</p>
          <Button onClick={() => navigate('/')} btnName="Go Home" isYellow />
        </div>
      </div>
    </section>
  );
};

export default FourOFour;
