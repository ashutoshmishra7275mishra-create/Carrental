import { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { Search, Calendar, MapPin, Award, Shield, Sparkles, CheckCircle, Star } from 'lucide-react';
import CarCard from '../CarCard';

export default function Home() {
  const { cars, setActivePage, setFilters, setWizardPreFillDates } = useContext(AppContext);

  // Local states for quick search form
  const [pickupLocation, setPickupLocation] = useState('');
  const [dropoffLocation, setDropoffLocation] = useState('');
  const [pickupDate, setPickupDate] = useState('');
  const [dropoffDate, setDropoffDate] = useState('');

  const featuredCars = cars.filter(car => car.rating >= 4.8).slice(0, 3);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!pickupLocation || !pickupDate || !dropoffDate) {
      alert("Please fill in pickup location, pickup date, and dropoff date.");
      return;
    }

    // Set wizard pre-fill dates in context
    setWizardPreFillDates({
      pickupDate,
      dropoffDate,
      pickupLocation,
      dropoffLocation: dropoffLocation || pickupLocation
    });

    setFilters(prev => ({
      ...prev,
      search: pickupLocation
    }));

    // Switch to catalog
    setActivePage('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCategorySelect = (category) => {
    setFilters(prev => ({
      ...prev,
      category
    }));
    setActivePage('catalog');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="home-view">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="hero-overlay"></div>
        <div className="hero-container">
          <div className="hero-content">
            <h1 className="hero-title animate-fade-in">
              Unmatched Performance. <br />
              <span className="text-glow">Luxury Redefined.</span>
            </h1>
            <p className="hero-subtitle animate-fade-in-delay">
              Experience the adrenaline of sports cars, the efficiency of premium electrics, and the refinement of elite sedans. Your next journey starts here.
            </p>

            <div className="hero-stats animate-fade-in-delay-2">
              <div className="hero-stat-item">
                <span className="stat-num">50+</span>
                <span className="stat-lbl">Premium Fleet</span>
              </div>
              <div className="hero-stat-item">
                <span className="stat-num">12k+</span>
                <span className="stat-lbl">Happy Trips</span>
              </div>
              <div className="hero-stat-item">
                <span className="stat-num">4.9</span>
                <span className="stat-lbl">Average Rating</span>
              </div>
            </div>
          </div>

          {/* Quick Booking Widget */}
          <div className="search-widget-container animate-slide-in">
            <div className="widget-header">
              <Sparkles className="header-icon-gold" size={18} />
              <h3>Secure Your Luxury Ride</h3>
            </div>

            <form onSubmit={handleSearchSubmit} className="search-form">
              <div className="input-group-row">
                <div className="form-group">
                  <label><MapPin size={14} /> Pickup Location</label>
                  <input
                    type="text"
                    placeholder="City or Airport (e.g. JFK Airport)"
                    value={pickupLocation}
                    onChange={(e) => setPickupLocation(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label><MapPin size={14} /> Dropoff Location</label>
                  <input
                    type="text"
                    placeholder="Same as pickup"
                    value={dropoffLocation}
                    onChange={(e) => setDropoffLocation(e.target.value)}
                  />
                </div>
              </div>

              <div className="input-group-row">
                <div className="form-group">
                  <label><Calendar size={14} /> Pickup Date</label>
                  <input
                    type="date"
                    min={new Date().toISOString().split('T')[0]}
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label><Calendar size={14} /> Dropoff Date</label>
                  <input
                    type="date"
                    min={pickupDate || new Date().toISOString().split('T')[0]}
                    value={dropoffDate}
                    onChange={(e) => setDropoffDate(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" className="search-submit-btn">
                <Search size={18} />
                <span>Search Available Fleet</span>
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Category Shortcut Section */}
      <section className="categories-section">
        <div className="section-header text-center">
          <span className="section-tagline">CURATED SELECTION</span>
          <h2 className="section-title">Select by Elite Category</h2>
          <div className="header-line"></div>
        </div>

        <div className="categories-grid">
          {[
            { id: 'sports', name: 'Sports Coupe', count: 'Mustangs, Porsches, Corvettes', img: 'https://images.unsplash.com/photo-1614162692292-7ac56d7f7f1e?auto=format&fit=crop&w=300&q=80' },
            { id: 'electric', name: 'Electric Hyper', count: 'Teslas, Taycans, Audi e-trons', img: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=300&q=80' },
            { id: 'luxury', name: 'Luxury Sedan', count: 'Mercedes S-Class, BMW 7s', img: 'https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=300&q=80' },
            { id: 'suv', name: 'Premium SUV', count: 'Range Rovers, Jeeps', img: 'https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?auto=format&fit=crop&w=300&q=80' },
            { id: 'economy', name: 'Fuel Efficient', count: 'Toyota Hybrid, Honda Civic', img: 'https://images.unsplash.com/photo-1621007947382-cc347941150e?auto=format&fit=crop&w=300&q=80' },
          ].map((cat) => (
            <div
              key={cat.id}
              className="category-card"
              onClick={() => handleCategorySelect(cat.id)}
            >
              <div className="category-img-container">
                <img src={cat.img} alt={cat.name} className="category-img" />
                <div className="category-overlay"></div>
              </div>
              <div className="category-info">
                <h3>{cat.name}</h3>
                <p>{cat.count}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Showcase */}
      <section className="featured-showcase">
        <div className="section-header flex-row">
          <div>
            <span className="section-tagline">FLEET HIGHLIGHTS</span>
            <h2 className="section-title">Highest Rated Vehicles</h2>
          </div>
          <button className="view-all-btn" onClick={() => handleCategorySelect('all')}>
            View Full Fleet →
          </button>
        </div>

        <div className="featured-grid">
          {featuredCars.map(car => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section id="why-us-section" className="why-us-section">
        <div className="why-us-container">
          <div className="why-us-image">
            <img
              src="https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=80"
              alt="Luxury Driving"
              className="why-img"
            />
            <div className="why-floating-card">
              <Award size={32} className="card-floating-icon" />
              <div>
                <h4>Best Luxury Rental</h4>
                <p>Award Winner 2025</p>
              </div>
            </div>
          </div>

          <div className="why-us-content">
            <span className="section-tagline">THE DRIVELUXE EXPERIENCE</span>
            <h2 className="section-title">Elevate Your Standard of Driving</h2>
            <p className="section-desc">
              We don't just rent vehicles; we provide access to dream drives. Our fleet is meticulously inspected, deep-cleaned, and delivered with a full charge/fuel tank.
            </p>

            <ul className="why-features-list">
              <li>
                <CheckCircle size={20} className="check-icon-gold" />
                <div>
                  <h4>Zero Hidden Charges</h4>
                  <p>What you book is exactly what you pay. Pricing includes full transparency.</p>
                </div>
              </li>
              <li>
                <Shield size={20} className="check-icon-gold" />
                <div>
                  <h4>Comprehensive Protection</h4>
                  <p>Every booking includes standard coverage, with optional premium upgrades.</p>
                </div>
              </li>
              <li>
                <Sparkles size={20} className="check-icon-gold" />
                <div>
                  <h4>VIP Delivery Services</h4>
                  <p>Option to have the vehicle delivered straight to your home or terminal gate.</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="testimonials-section">
        <div className="section-header text-center">
          <span className="section-tagline">REVIEWS</span>
          <h2 className="section-title">What Our Guests Say</h2>
          <div className="header-line"></div>
        </div>

        <div className="testimonials-grid">
          {[
            { name: "Johnathan Wick", role: "CEO, Continental", text: "DriveLuxe delivers exactly what is promised. The Corvette C8 was in pristine condition, and the checkout was seamless. The admin toggle feature is also incredibly smart!", rating: 5, avatar: "JW" },
            { name: "Seraphina Vance", role: "Fashion Designer", text: "The Tesla S Plaid was fully charged and delivered to my hotel. Their service makes renting cars feel premium again. I will definitely use them for my next collection tour.", rating: 5, avatar: "SV" },
            { name: "Marcus Broadus", role: "Venture Capitalist", text: "Exceptional fleet. Booking took less than two minutes, and returning the car was even faster. Highly recommend the S-Class for business travel.", rating: 5, avatar: "MB" }
          ].map((t, idx) => (
            <div key={idx} className="testimonial-card">
              <div className="stars-group">
                {[...Array(t.rating)].map((_, i) => (
                  <Star key={i} size={14} fill="currentColor" className="star-icon" />
                ))}
              </div>
              <p className="testimonial-text">"{t.text}"</p>
              <div className="testimonial-author">
                <div className="author-avatar">{t.avatar}</div>
                <div>
                  <h4>{t.name}</h4>
                  <span>{t.role}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
