import { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { Car, User, Shield } from 'lucide-react';

export default function Navbar() {
  const { activePage, setActivePage, currentUser, toggleUserRole } = useContext(AppContext);

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <div className="nav-logo" onClick={() => setActivePage('home')}>
          <Car className="logo-icon" size={32} />
          <span className="logo-text">Drive<span className="logo-highlight">Luxe</span></span>
        </div>

        {/* Navigation Links */}
        <div className="nav-links">
          <button 
            className={`nav-link-btn ${activePage === 'home' ? 'active' : ''}`}
            onClick={() => setActivePage('home')}
          >
            Home
          </button>
          <button 
            className={`nav-link-btn ${activePage === 'catalog' ? 'active' : ''}`}
            onClick={() => setActivePage('catalog')}
          >
            Find Cars
          </button>
          <button 
            className={`nav-link-btn ${activePage === 'bookings' ? 'active' : ''}`}
            onClick={() => setActivePage('bookings')}
          >
            My Bookings
          </button>
          {currentUser.role === 'admin' && (
            <button 
              className={`nav-link-btn admin-badge-btn ${activePage === 'admin' ? 'active' : ''}`}
              onClick={() => setActivePage('admin')}
            >
              <Shield size={14} className="badge-icon" />
              Admin Panel
            </button>
          )}
        </div>

        {/* User profile & Role switcher */}
        <div className="nav-actions">
          {/* Quick Role Switcher */}
          <div className="role-switcher-container">
            <span className="role-label">Mode:</span>
            <button 
              className={`role-toggle-btn ${currentUser.role === 'admin' ? 'admin-active' : ''}`}
              onClick={toggleUserRole}
              title={`Switch to ${currentUser.role === 'customer' ? 'Admin' : 'Customer'} Mode`}
            >
              <span className="toggle-slider"></span>
              <span className="role-text-label">
                {currentUser.role === 'admin' ? 'Admin' : 'Customer'}
              </span>
            </button>
          </div>

          {/* User profile badge */}
          <div className="user-profile-badge">
            <div className="avatar-circle">
              {currentUser.role === 'admin' ? <Shield size={16} /> : <User size={16} />}
            </div>
            <div className="user-info-desktop">
              <span className="user-name">{currentUser.name}</span>
              <span className="user-role">{currentUser.role}</span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
