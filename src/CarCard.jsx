import { useContext } from 'react';
import { AppContext } from './context/AppContext';
import { Users, Fuel, Compass, Star, Settings } from 'lucide-react';
import { formatCurrency } from './utils/helpers';

export default function CarCard({ car }) {
  const { openBookingWizard } = useContext(AppContext);

  // Helper for badge color styling
  const getCategoryClass = (category) => {
    switch (category) {
      case 'sports': return 'badge-sports';
      case 'electric': return 'badge-electric';
      case 'luxury': return 'badge-luxury';
      case 'suv': return 'badge-suv';
      default: return 'badge-economy';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'Rented': return 'Currently Rented';
      case 'Maintenance': return 'In Maintenance';
      default: return 'Book Now';
    }
  };

  return (
    <div className={`car-card ${car.status !== 'Available' ? 'card-disabled' : ''}`}>
      {/* Category Badge */}
      <div className="card-header-badge">
        <span className={`category-badge ${getCategoryClass(car.category)}`}>
          {car.category.toUpperCase()}
        </span>
        {car.status !== 'Available' && (
          <span className={`status-badge ${car.status === 'Rented' ? 'status-rented' : 'status-maintenance'}`}>
            {car.status}
          </span>
        )}
      </div>

      {/* Car Image */}
      <div className="car-image-container">
        <img src={car.image} alt={`${car.brand} ${car.model}`} className="car-card-img" />
        <div className="img-overlay">
          <span className="car-year">{car.year}</span>
        </div>
      </div>

      {/* Car Info */}
      <div className="car-card-details">
        <div className="car-title-row">
          <h3 className="car-brand-name">{car.brand}</h3>
          <h4 className="car-model-name">{car.model}</h4>
        </div>

        {/* Rating row */}
        <div className="car-rating-row">
          <div className="stars-group">
            <Star className="star-icon" size={14} fill="currentColor" />
            <span className="rating-value">{car.rating}</span>
          </div>
          <span className="reviews-count">({car.reviews} reviews)</span>
        </div>

        {/* Quick Specs Grid */}
        <div className="specs-grid">
          <div className="spec-item" title="Engine">
            <Compass size={14} className="spec-icon" />
            <span className="spec-text">{car.engine.split(' ')[0]}</span>
          </div>
          <div className="spec-item" title="Transmission">
            <Settings size={14} className="spec-icon" />
            <span className="spec-text">{car.transmission}</span>
          </div>
          <div className="spec-item" title="Fuel Type">
            <Fuel size={14} className="spec-icon" />
            <span className="spec-text">{car.fuel}</span>
          </div>
          <div className="spec-item" title="Seats">
            <Users size={14} className="spec-icon" />
            <span className="spec-text">{car.seats} Seats</span>
          </div>
        </div>

        {/* Features Preview */}
        <div className="features-preview-row">
          {car.features.slice(0, 2).map((feat, idx) => (
            <span key={idx} className="feat-pill">{feat}</span>
          ))}
          {car.features.length > 2 && (
            <span className="feat-pill-more">+{car.features.length - 2} more</span>
          )}
        </div>

        {/* Pricing & CTA */}
        <div className="card-footer-pricing">
          <div className="price-box">
            <span className="price-amount">{formatCurrency(car.price)}</span>
            <span className="price-period">/ day</span>
          </div>

          <button
            className={`card-cta-btn ${car.status !== 'Available' ? 'btn-disabled' : ''}`}
            disabled={car.status !== 'Available'}
            onClick={() => openBookingWizard(car)}
          >
            {getStatusText(car.status)}
          </button>
        </div>
      </div>
    </div>
  );
}
