import { useContext } from 'react';
import { AppContext } from '../context/AppContext';
import { SlidersHorizontal, RotateCcw, AlertTriangle } from 'lucide-react';
import CarCard from '../CarCard';

export default function Catalog() {
  const { cars, filters, setFilters } = useContext(AppContext);

  // Filter handlers
  const handleSearchChange = (e) => {
    setFilters(prev => ({ ...prev, search: e.target.value }));
  };

  const handleCategoryChange = (category) => {
    setFilters(prev => ({ ...prev, category }));
  };

  const handleTransmissionChange = (e) => {
    setFilters(prev => ({ ...prev, transmission: e.target.value }));
  };

  const handleMaxPriceChange = (e) => {
    setFilters(prev => ({ ...prev, maxPrice: Number(e.target.value) }));
  };

  const handleSortChange = (e) => {
    setFilters(prev => ({ ...prev, sort: e.target.value }));
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      category: 'all',
      minPrice: 0,
      maxPrice: 300,
      transmission: 'all',
      sort: 'popular'
    });
  };

  // Filtering Logic
  const filteredCars = cars.filter(car => {
    // 1. Text Search Match (Brand, Model, Features)
    const searchText = filters.search.toLowerCase();
    const matchesSearch =
      car.brand.toLowerCase().includes(searchText) ||
      car.model.toLowerCase().includes(searchText) ||
      car.features.some(f => f.toLowerCase().includes(searchText));

    // 2. Category Match
    const matchesCategory = filters.category === 'all' || car.category === filters.category;

    // 3. Transmission Match
    const matchesTransmission = filters.transmission === 'all' || car.transmission === filters.transmission;

    // 4. Price Match
    const matchesPrice = car.price <= filters.maxPrice || filters.maxPrice === 0;

    return matchesSearch && matchesCategory && matchesTransmission && matchesPrice;
  });

  // Sorting Logic
  const sortedCars = [...filteredCars].sort((a, b) => {
    if (filters.sort === 'price-asc') {
      return a.price - b.price;
    } else if (filters.sort === 'price-desc') {
      return b.price - a.price;
    } else {
      // popular: by rating, then by reviews count
      return b.rating !== a.rating ? b.rating - a.rating : b.reviews - a.reviews;
    }
  });

  return (
    <div className="catalog-view">
      {/* Title Header */}
      <div className="catalog-hero">
        <div className="catalog-hero-overlay"></div>
        <div className="catalog-hero-content">
          <h1>Find Your Perfect Ride</h1>
          <p>Browse our extensive collection of hypercars, premium SUVs, and luxury sedans.</p>
        </div>
      </div>

      <div className="catalog-container">
        {/* Sidebar Filters */}
        <aside className="filters-sidebar">
          <div className="sidebar-header">
            <div className="header-title-box">
              <SlidersHorizontal size={18} className="icon-gold" />
              <h3>Refine Fleet</h3>
            </div>
            <button className="reset-filters-btn" onClick={resetFilters} title="Reset all filters">
              <RotateCcw size={14} />
              <span>Clear</span>
            </button>
          </div>

          <div className="filter-group">
            <label className="filter-label">Search Vehicle</label>
            <input
              type="text"
              placeholder="e.g. Porsche, GPS, V8..."
              value={filters.search}
              onChange={handleSearchChange}
              className="filter-input"
            />
          </div>

          <div className="filter-group">
            <label className="filter-label">Category</label>
            <div className="category-pills">
              {['all', 'sports', 'electric', 'luxury', 'suv', 'economy'].map(cat => (
                <button
                  key={cat}
                  className={`category-pill-btn ${filters.category === cat ? 'active' : ''}`}
                  onClick={() => handleCategoryChange(cat)}
                >
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="filter-group">
            <label className="filter-label">Transmission</label>
            <select
              value={filters.transmission}
              onChange={handleTransmissionChange}
              className="filter-select"
            >
              <option value="all">All Transmissions</option>
              <option value="Automatic">Automatic Only</option>
              <option value="Manual">Manual Only</option>
            </select>
          </div>

          <div className="filter-group">
            <div className="price-slider-header">
              <label className="filter-label">Max Price / Day</label>
              <span className="price-val-indicator">${filters.maxPrice === 0 ? 300 : filters.maxPrice}</span>
            </div>
            <input
              type="range"
              min="50"
              max="300"
              step="10"
              value={filters.maxPrice === 0 ? 300 : filters.maxPrice}
              onChange={handleMaxPriceChange}
              className="price-slider-input"
            />
            <div className="slider-limits">
              <span>$50</span>
              <span>$300</span>
            </div>
          </div>
        </aside>

        {/* Catalog Main Panel */}
        <main className="catalog-main-content">
          {/* Sorting / Results Count header */}
          <div className="catalog-results-header">
            <span className="results-count">
              Showing <strong>{sortedCars.length}</strong> of <strong>{cars.length}</strong> vehicles
            </span>

            <div className="sort-box">
              <span className="sort-label">Sort by:</span>
              <select value={filters.sort} onChange={handleSortChange} className="sort-select">
                <option value="popular">Most Popular</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Cars Grid */}
          {sortedCars.length > 0 ? (
            <div className="cars-catalog-grid">
              {sortedCars.map(car => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          ) : (
            <div className="no-results-card">
              <AlertTriangle className="no-results-icon" size={48} />
              <h3>No Vehicles Found</h3>
              <p>We couldn't find any vehicles matching your active search and filter choices.</p>
              <button className="reset-cta-btn" onClick={resetFilters}>
                Reset Filter Choices
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
