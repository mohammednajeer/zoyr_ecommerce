import React, { useEffect, useState } from 'react';
import logo from '../assets/logoblack.png';
import heart from "../assets/heart (1).png";
import car1 from '../assets/dollar.png';
import './NavBar.css';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../api/api';

function NavBar() {
  const nav = useNavigate();
  const [loggedUser, setLoggedUser] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      try {
        const res = await api.get("profile/", { withCredentials: true });
        setLoggedUser(res.data);
      } catch {
        setLoggedUser(null);
      }
    }
    checkAuth();
  }, []);

  const handleLogout = async () => {
    try {
      await api.post("logout/");
    } catch (err) {
      console.error("Logout error:", err);
    }
    nav("/login");
    toast.dark("Logged out");
  };

  const handleUserOption = (e) => {
    const value = e.target.value;
    if (value === "logout") handleLogout();
    if (value === "profile") nav("/profile");
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    } else {
      nav("/");
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 250);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className={`navbar ${scrolled ? 'scrolled' : ''} ${isOpen ? 'menu-open' : ''}`}>
      <div className="navbar-inner">
        {/* Left: Brand Logo */}
        <div onClick={() => { nav("/"); setIsOpen(false); }} className="logocont">
          <img src={logo} alt="ZOYR" />
        </div>

        {/* Center: Primary Navigation */}
        <nav className={`leftside ${isOpen ? 'open' : ''}`} aria-label="Main navigation">
          <ul>
            <li onClick={() => { nav("/product"); setIsOpen(false); }}>Cars</li>
            <li onClick={() => { scrollToSection("about"); setIsOpen(false); }}>About</li>
            <li onClick={() => { scrollToSection("contact"); setIsOpen(false); }}>Contact</li>
          </ul>
        </nav>

        {/* Right: Actions & Auth */}
        <div className={`rightside ${isOpen ? 'open' : ''}`}>
          <ul>
            <li>
              <button
                type="button"
                className="nav-icon-btn"
                onClick={() => { nav('/wishlist'); setIsOpen(false); }}
                aria-label="Wishlist"
                title="Wishlist"
              >
                <img className="navimgs" src={heart} alt="Wishlist" />
              </button>
            </li>
            <li>
              <button
                type="button"
                className="nav-icon-btn"
                onClick={() => { nav("/cart"); setIsOpen(false); }}
                aria-label="Reservations"
                title="Reserved vehicles"
              >
                <img className="navimgs" src={car1} alt="Reservations" />
              </button>
            </li>
            <li className="nav-auth-cell">
              {loggedUser ? (
                <select className="user-select" onChange={handleUserOption} defaultValue="username">
                  <option value="username" disabled>{loggedUser.username}</option>
                  <option value="profile">Profile</option>
                  <option value="logout">Logout</option>
                </select>
              ) : (
                <div className="nav-auth-actions">
                  <button
                    type="button"
                    className="nav-login-btn"
                    onClick={() => { nav("/login"); setIsOpen(false); }}
                  >
                    Log in
                  </button>
                  <button
                    type="button"
                    className="nav-cta-pill"
                    onClick={() => { nav("/signup"); setIsOpen(false); }}
                  >
                    Get started
                  </button>
                </div>
              )}
            </li>
          </ul>
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          className="mobile-menu-toggle"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Toggle Menu"
        >
          <span className="dot" />
          <span className="dot" />
          <span className="dot" />
        </button>
      </div>

      {/* Mobile Drawer Overlay */}
      <div className={`mobile-menu-drawer ${isOpen ? 'open' : ''}`}>
        <ul className="mobile-nav-links">
          <li onClick={() => { nav("/product"); setIsOpen(false); }}>Cars</li>
          <li onClick={() => { scrollToSection("about"); setIsOpen(false); }}>About</li>
          <li onClick={() => { scrollToSection("contact"); setIsOpen(false); }}>Contact</li>
          <li onClick={() => { nav('/wishlist'); setIsOpen(false); }}>Wishlist</li>
          <li onClick={() => { nav('/cart'); setIsOpen(false); }}>Reservations</li>
          {loggedUser ? (
            <>
              <li onClick={() => { nav('/profile'); setIsOpen(false); }}>Profile ({loggedUser.username})</li>
              <li className="mobile-logout-item" onClick={() => { handleLogout(); setIsOpen(false); }}>
                Logout
              </li>
            </>
          ) : (
            <>
              <li onClick={() => { nav("/login"); setIsOpen(false); }}>Log in</li>
              <li>
                <button
                  type="button"
                  className="nav-cta-pill"
                  onClick={() => { nav("/signup"); setIsOpen(false); }}
                >
                  Get started
                </button>
              </li>
            </>
          )}
        </ul>
      </div>
    </header>
  );
}

export default NavBar;
