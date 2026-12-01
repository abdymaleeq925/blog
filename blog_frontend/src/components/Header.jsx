import { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import { IoSunnyOutline, IoMenuOutline, IoCloseOutline } from 'react-icons/io5';
import { FaRegMoon } from 'react-icons/fa';
import Icon from '../assets/icons/icon.svg';

import { Button } from './ui/Button';
import { toggleTheme } from '../redux/themeSlice';
import { logOut } from '../redux/authActions';

import '../styles/header.scss';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/posts', label: 'Posts' },
  { to: '/videos', label: 'Videos' },
  { to: '/resources', label: 'Resources' },
];

const UserMenu = ({ user, isOpen, onToggle, onNavigate, onLogout, menuId }) => (
  <div className="dropdown">
    <button
      type="button"
      className="action-btn-yellow dropdown__toggle"
      aria-haspopup="true"
      aria-expanded={isOpen}
      aria-controls={menuId}
      onClick={onToggle}
    >
      {user?.fullName}
    </button>
    <ul id={menuId} className={`dropdown__menu ${isOpen ? 'active' : ''}`}>
      <li>
        <NavLink to={`/profile/${user?._id}`} onClick={onNavigate}>
          My Profile
        </NavLink>
      </li>
      <li>
        <button type="button" onClick={onLogout} className="logout-btn">
          Log Out
        </button>
      </li>
    </ul>
  </div>
);

const Header = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const theme = useSelector((state) => state.theme.value);
  const isLoggedIn = useSelector((state) => state.auth.isLoggedIn);
  const user = useSelector((state) => state.auth.data);

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const dropdownRef = useRef(null);
  const menuRef = useRef(null);
  const toggleRef = useRef(null);

  const closeMenu = () => setIsMenuOpen(false);
  const closeAll = () => {
    setIsDropdownOpen(false);
    closeMenu();
  };

  const handleLogout = () => {
    dispatch(logOut());
    closeAll();
    navigate('/');
  };

  const goTo = (path) => {
    navigate(path);
    closeMenu();
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    // Mobile browser toolbar follows the page background
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#fbf7f1' : '#141414');
  }, [theme]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target) &&
        toggleRef.current &&
        !toggleRef.current.contains(event.target)
      ) {
        setIsMenuOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setIsDropdownOpen(false);
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const userMenuProps = {
    user,
    isOpen: isDropdownOpen,
    onToggle: () => setIsDropdownOpen((open) => !open),
    onNavigate: closeAll,
    onLogout: handleLogout,
  };

  return (
    <header className="header">
      <div className="container">
        <div className="header__wrapper">
          <Link className="header__logo" to="/" onClick={closeMenu} aria-label="FutureTech — home">
            <img src={Icon} alt="" aria-hidden="true" />
            <span className="header__logo-text">FutureTech</span>
          </Link>
          <nav aria-label="Main">
            <ul id="main-menu" className={`header__navs ${isMenuOpen ? 'active' : ''}`} ref={menuRef}>
              {NAV_LINKS.map(({ to, label, end }) => (
                <li key={to}>
                  <NavLink to={to} end={end} onClick={closeMenu}>
                    {label}
                  </NavLink>
                </li>
              ))}
              <li className="mobile-cta">
                {isLoggedIn ? (
                  <div className="mobile-cta__wrapper">
                    <Button btnName="Create Post" onClick={() => goTo('/create-post')} isYellow />
                    <UserMenu {...userMenuProps} menuId="user-menu-mobile" />
                  </div>
                ) : (
                  <Button btnName="Log In" onClick={() => goTo('/profile/registration')} isYellow />
                )}
              </li>
            </ul>
          </nav>
          <div className="header__cta">
            {isLoggedIn ? (
              <div className="header__cta-list" ref={dropdownRef}>
                <Button btnName="Create Post" onClick={() => navigate('/create-post')} isYellow />
                <UserMenu {...userMenuProps} menuId="user-menu" />
              </div>
            ) : (
              <Button btnName="Log In" onClick={() => navigate('/profile/registration')} isYellow />
            )}
            <button
              type="button"
              className={`header__menu-icon ${isMenuOpen ? 'active' : ''}`}
              onClick={() => setIsMenuOpen((open) => !open)}
              ref={toggleRef}
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMenuOpen}
              aria-controls="main-menu"
            >
              {isMenuOpen ? <IoCloseOutline aria-hidden="true" /> : <IoMenuOutline aria-hidden="true" />}
            </button>
            <button
              type="button"
              className="switch"
              onClick={() => dispatch(toggleTheme())}
              aria-label="Dark theme"
              aria-pressed={theme === 'dark'}
            >
              <span className="switch-toggles">
                <span className="day"><IoSunnyOutline aria-hidden="true" /></span>
                <span className="night"><FaRegMoon aria-hidden="true" /></span>
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
