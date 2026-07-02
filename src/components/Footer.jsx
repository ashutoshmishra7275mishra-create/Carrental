import { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { Car, Mail, Phone, MapPin, ShieldCheck, Heart } from 'lucide-react';

export default function Footer() {
  const { setActivePage, setFilters } = useContext(AppContext);

  const handleCategoryClick = (category) => {
    setFilters(prev => ({ ...prev, category }));
    setActivePage('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Branding & Mission */}
        <div className="footer-brand">
          <div className="footer-logo" onClick={() => { setActivePage('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
            <Car className="footer-logo-icon" size={26} />
            <span className="footer-logo-text">Drive<span className="logo-highlight">Luxe</span></span>
          </div>
          <p className="footer-description">
            Experience peak performance and extreme comfort. From sports coupes to electric cruisers, find the perfect luxury ride for your journey.
          </p>
          <div className="footer-badge">
            <ShieldCheck size={16} className="badge-icon-gold" />
            <span>100% Insured & Verified Fleet</span>
          </div>
        </div>

        {/* Quick Links */}
        <div className="footer-links-group">
          <h4 className="footer-heading">Explore</h4>
          <ul className="footer-links">
            <li><button onClick={() => { setActivePage('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Home</button></li>
            <li><button onClick={() => { setActivePage('catalog'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Car Fleet</button></li>
            <li><button onClick={() => { setActivePage('bookings'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>My Bookings</button></li>
            <li><button onClick={() => { setActivePage('home'); document.getElementById('why-us-section')?.scrollIntoView({ behavior: 'smooth' }); }}>Why Choose Us</button></li>
          </ul>
        </div>

        {/* Categories Shortcut */}
        <div className="footer-links-group">
          <h4 className="footer-heading">Categories</h4>
          <ul className="footer-links">
            <li><button onClick={() => handleCategoryClick('sports')}>Sports Cars</button></li>
            <li><button onClick={() => handleCategoryClick('electric')}>Electric Hypercars</button></li>
            <li><button onClick={() => handleCategoryClick('luxury')}>Luxury Sedans</button></li>
            <li><button onClick={() => handleCategoryClick('suv')}>Adventure SUVs</button></li>
            <li><button onClick={() => handleCategoryClick('economy')}>Fuel Efficient</button></li>
          </ul>
        </div>

        {/* Contact info */}
        <div className="footer-contact">
          <h4 className="footer-heading">Get in Touch</h4>
          <ul className="footer-contact-list">
            <li>
              <Phone size={16} className="contact-icon" />
              <span>+1 (555) 492-LUXE</span>
            </li>
            <li>
              <Mail size={16} className="contact-icon" />
              <span>reservations@driveluxe.com</span>
            </li>
            <li>
              <MapPin size={16} className="contact-icon" />
              <span>725 Fifth Avenue, New York, NY</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Copyright row */}
      <div className="footer-bottom">
        <div className="footer-bottom-container">
          <p className="copyright-text">
            © {new Date().getFullYear()} DriveLuxe Car Rentals Inc. All rights reserved.
          </p>
          <p className="footer-author">
            Made with <Heart size={12} className="heart-icon" /> for a premium experience
          </p>
        </div>
      </div>
    </footer>
  );
}
