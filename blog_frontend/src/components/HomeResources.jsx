import { useNavigate } from 'react-router-dom';

import { Button } from './ui/Button';
import Title from './Title'

import avatar1 from '../assets/avatar1.png';
import avatar2 from '../assets/avatar2.png';
import avatar3 from '../assets/avatar3.png';
import avatar4 from '../assets/avatar4.png';
import avatar5 from '../assets/avatar5.png';
import avatar6 from '../assets/avatar6.png';
import avatar7 from '../assets/avatar7.png';
import avatar8 from '../assets/avatar8.png';
import ebooks from '../assets/icons/ebooks.svg';
import ebooksImage from '../assets/ebooksImage.webp';
import whitepapers from '../assets/icons/whitepapers.svg';
import whitepapersImage from '../assets/whitepapersImage.webp';

import exploreIcon from '../assets/icons/exploreIcon.svg';
import previewIcon from '../assets/icons/previewIcon.svg';


const HomeResources = () => {

  const navigate = useNavigate();

  return (
    <div>
      <Title
        tag="Your Gateway to In-Depth Information"
        title="Unlock Valuable Knowledge with FutureTech's Resources"
        button={{ text: "View All Resources", href: "/resources" }}
      />

      <div className='homeresources'>
        <div className="homeresources-title-1">
          <div className="homeresources-title-container">
            <img src={ebooks} alt="" />
            <div className="homeresources-title-content">
              <h4 className='homeresources-heading'>Videos</h4>
              <p className='homeresources-paragraph'>Explore our collection of videos covering a wide spectrum of future technology topics.</p>
            </div>
            <Button onClick={() => navigate("/videos")} btnName="Watch Videos Now" btnIcon={exploreIcon} />
          </div>
          <div className="homeresources-title-downloads">
            <div className="homeresources-content">
              <p className='homeresources-heading'>Downloaded By</p>
              <p className='homeresources-text'>10k+ Users</p>
            </div>
            <div className="homeresources-downloaded-avatars">
              <img src={avatar1} alt="" className="avatar-list" />
              <img src={avatar2} alt="" className="avatar-list" />
              <img src={avatar3} alt="" className="avatar-list" />
              <img src={avatar4} alt="" className="avatar-list" />
            </div>
          </div>
        </div>
        <div className="homeresources-description-1">
          <div className="homeresources-description-info-1">
            <p className="homeresources-description-heading-1">Variety of Topics</p>
            <p className="homeresources-description-text-1">Topics include AI in education (25%), environment (20%), healthcare (15%), quantum computing (25%), and biotechnology (15%).</p>
          </div>
          <img src={ebooksImage} alt="Ebooks preview" width="917" height="332" loading="lazy" />
          <div className="homeresources-description-info-2">
            <div className="homeresources-total">
              <p className="homeresources-description-heading-2">Total Videos</p>
              <p className="homeresources-description-text-2">Over 10+ videos</p>
            </div>
            <div className="homeresources-downloads">
              <div className="homeresources-downloads-content">
                <p className="homeresources-description-heading-2">Watch Formats</p>
                <p className="homeresources-description-text-2">MP4 format for access.</p>
              </div>
              <Button onClick={() => navigate("/videos")} btnName="Preview" btnIcon={previewIcon} />
            </div>
          </div>
          <div className="homeresources-description-info-3">
            <p className="homeresources-description-heading-3">Average Author Expertise</p>
            <p className="homeresources-description-text-3">Videos are authored by renowned experts with an average of 15 years of experience</p>
          </div>
        </div>

        <div className="homeresources-title-2">
          <div className="homeresources-title-container">
            <img src={whitepapers} alt="" />
            <div className="homeresources-title-content">
              <h4 className='homeresources-heading'>Whitepapers</h4>
              <p className='homeresources-paragraph'>Dive into comprehensive reports and analyses with our collection of whitepapers. </p>
            </div>
            <Button onClick={() => navigate("/resources")} btnName="Download Whitepapers Now" btnIcon={exploreIcon} />
          </div>
          <div className="homeresources-title-downloads">
            <div className="homeresources-content">
              <p className='homeresources-heading'>Downloaded By</p>
              <p className='homeresources-text'>10k+ Users</p>
            </div>
            <div className="homeresources-downloaded-avatars">
              <img src={avatar5} alt="" className="avatar-list" />
              <img src={avatar6} alt="" className="avatar-list" />
              <img src={avatar7} alt="" className="avatar-list" />
              <img src={avatar8} alt="" className="avatar-list" />
            </div>
          </div>
        </div>
        <div className="homeresources-description-2">
          <div className="homeresources-description-info-1">
            <p className="homeresources-description-heading-1">Topics Coverage</p>
            <p className="homeresources-description-text-1">Whitepapers cover quantum computing (20%), AI ethics (15%), space mining prospects (20%), AI in healthcare (15%), and renewable energy strategies (30%).</p>
          </div>
          <img src={whitepapersImage} alt="Whitepapers preview" width="917" height="332" loading="lazy" />
          <div className="homeresources-description-info-2">
            <div className="homeresources-total">
              <p className="homeresources-description-heading-2">Total Whitepapers</p>
              <p className="homeresources-description-text-2">Over 50 whitepapers</p>
            </div>
            <div className="homeresources-downloads">
              <div className="homeresources-downloads-content">
                <p className="homeresources-description-heading-2">Download Formats</p>
                <p className="homeresources-description-text-2">PDF format for access.</p>
              </div>
              <Button onClick={() => navigate("/resources?category=Ebooks")} btnName="Preview" btnIcon={previewIcon} />
            </div>
          </div>
          <div className="homeresources-description-info-3">
            <p className="homeresources-description-heading-3">Average Author Expertise</p>
            <p className="homeresources-description-text-3">Whitepapers are authored by subject matter experts with an average of 20 years of experience.</p>
          </div>
        </div>

      </div>
    </div>
  )
}

export default HomeResources