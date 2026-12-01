import { Link } from 'react-router-dom';

import { FaLinkedin, FaGithub, FaTelegram } from 'react-icons/fa';

const NewBadge = () => <span className="new-badge">New</span>;

/** Every link points to a page or section that exists. */
export const FOOTER_GROUPS = [
  {
    title: 'Home',
    items: [
      { label: 'Features', to: '/#features' },
      { label: 'Posts', to: '/posts' },
      { label: 'Resources', to: '/resources', isNew: true },
      { label: 'Testimonials', to: '/#testimonials' },
      { label: 'Contact Us', to: '/contact-us' },
    ],
  },
  {
    title: 'News',
    items: [
      { label: 'Trending Stories', to: '/posts' },
      { label: 'Videos', to: '/videos' },
    ],
  },
  {
    title: 'Blogs',
    items: [
      { label: 'Quantum Computing', to: '/posts?category=Quantum#blogs' },
      { label: 'Biotechnology', to: '/posts?category=Biotechnology#blogs', isNew: true },
      { label: 'Healthcare', to: '/posts?category=Healthcare#blogs' },
      { label: 'Environment', to: '/posts?category=Environment#blogs' },
    ],
  },
  {
    title: 'Resources',
    items: [
      { label: 'Whitepapers', to: '/resources?category=Whitepapers' },
      { label: 'Ebooks', to: '/resources?category=Ebooks' },
      { label: 'Reports', to: '/resources?category=Reports' },
    ],
  },
];

const SOCIAL_LINKS = [
  { href: 'https://linkedin.com/in/abdymalik-batyrkulov', label: 'LinkedIn', Icon: FaLinkedin },
  { href: 'https://github.com/abdymaleeq925', label: 'GitHub', Icon: FaGithub },
  { href: 'https://t.me/naintufaiv55', label: 'Telegram', Icon: FaTelegram },
];

export const SocialLinks = ({ className = 'contact-social-btns' }) => (
  <div className={className}>
    {SOCIAL_LINKS.map(({ href, label, Icon }) => (
      <a key={href} href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} (opens in a new tab)`}>
        <Icon className="social-icon" aria-hidden="true" />
      </a>
    ))}
  </div>
);

const Footer = () => (
  <footer className="footer">
    <div className="container">
      <div className="footer-wrapper">
        <nav className="cta" aria-label="Footer">
          {FOOTER_GROUPS.map((group) => (
            <div className="cta-wrapper" key={group.title}>
              <p className="cta-title">{group.title}</p>
              <ul className="cta-items">
                {group.items.map((item) => (
                  <li className="cta-items-wrapper" key={item.label}>
                    <Link className="footer-cta" to={item.to}>
                      {item.label} {item.isNew && <NewBadge />}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="privacy">
          <SocialLinks />
          <p>© {new Date().getFullYear()} FutureTech. All rights reserved.</p>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
