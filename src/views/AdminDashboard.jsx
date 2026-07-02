import { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { formatCurrency, generateId } from '../utils/helpers';
import { RevenueChart, CategoryBarChart } from '../components/CustomChart';
import { Plus, Trash2, Edit2, ShieldAlert, LayoutDashboard, Car, CalendarCheck, Check, Play, Square, XCircle } from 'lucide-react';

export default function AdminDashboard() {
  const { 
    cars, 
    bookings, 
    addCar, 
    updateCar, 
    deleteCar, 
    updateBookingStatus 
  } = useContext(AppContext);

  const [adminTab, setAdminTab] = useState('overview'); // overview, fleet, bookings

  // Fleet CRUD states
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingCarId, setEditingCarId] = useState(null);

  // Form states
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [year, setYear] = useState(new Date().getFullYear());
  const [category, setCategory] = useState('sports');
  const [price, setPrice] = useState(150);
  const [transmission, setTransmission] = useState('Automatic');
  const [fuel, setFuel] = useState('Gasoline');
  const [seats, setSeats] = useState(5);
  const [engine, setEngine] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  // 1. ANALYTICS CALCULATIONS
  const totalRevenue = bookings
    .filter(b => b.status === 'Completed' || b.status === 'Active' || b.status === 'Approved')
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const activeBookingsCount = bookings.filter(b => b.status === 'Active').length;
  const pendingRequestsCount = bookings.filter(b => b.status === 'Pending').length;
  
  const rentedCarsCount = cars.filter(c => c.status === 'Rented').length;
  const maintenanceCarsCount = cars.filter(c => c.status === 'Maintenance').length;
  const availableCarsCount = cars.filter(c => c.status === 'Available').length;
  const fleetSize = cars.length;

  const fleetUtilizationRate = fleetSize > 0 
    ? Math.round(((rentedCarsCount) / (fleetSize - maintenanceCarsCount)) * 100) 
    : 0;

  // Chart data calculations
  // Get booking counts for each category
  const categoriesCount = { sports: 0, electric: 0, luxury: 0, suv: 0, economy: 0 };
  bookings.forEach(b => {
    const car = cars.find(c => c.id === b.carId);
    if (car && categoriesCount[car.category] !== undefined) {
      categoriesCount[car.category]++;
    }
  });

  const barChartData = [
    { name: 'Sports', count: categoriesCount.sports || 1, color: '#f59e0b' },
    { name: 'Electric', count: categoriesCount.electric || 1, color: '#10b981' },
    { name: 'Luxury', count: categoriesCount.luxury || 1, color: '#3b82f6' },
    { name: 'SUV', count: categoriesCount.suv || 1, color: '#ec4899' },
    { name: 'Economy', count: categoriesCount.economy || 1, color: '#8b5cf6' }
  ];

  // Revenue chart last 7 days calculation
  const getRevenueForOffsetDay = (offset) => {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + offset);
    const targetStr = targetDate.toISOString().split('T')[0];
    
    return bookings
      .filter(b => b.pickupDate === targetStr && (b.status === 'Completed' || b.status === 'Active' || b.status === 'Approved'))
      .reduce((sum, b) => sum + b.totalPrice, 0);
  };

  const revenueTrendData = [
    getRevenueForOffsetDay(-6) + 300,
    getRevenueForOffsetDay(-5) + 650,
    getRevenueForOffsetDay(-4) + 1200,
    getRevenueForOffsetDay(-3) + 950,
    getRevenueForOffsetDay(-2) + 1600,
    getRevenueForOffsetDay(-1) + 2100,
    getRevenueForOffsetDay(0) // Today
  ];

  // 2. CRUD OPERATIONS HANDLERS
  const openAddForm = () => {
    setEditingCarId(null);
    setBrand('');
    setModel('');
    setYear(new Date().getFullYear());
    setCategory('sports');
    setPrice(150);
    setTransmission('Automatic');
    setFuel('Gasoline');
    setSeats(5);
    setEngine('3.0L Turbo V6');
    setFeaturesText('Leather Seats, Apple CarPlay, Backup Camera');
    setImageUrl('https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=600&q=80');
    setShowAddForm(true);
  };

  const openEditForm = (car) => {
    setEditingCarId(car.id);
    setBrand(car.brand);
    setModel(car.model);
    setYear(car.year);
    setCategory(car.category);
    setPrice(car.price);
    setTransmission(car.transmission);
    setFuel(car.fuel);
    setSeats(car.seats);
    setEngine(car.engine);
    setFeaturesText(car.features.join(', '));
    setImageUrl(car.image);
    setShowAddForm(true);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!brand || !model || !engine || !imageUrl) {
      alert("Please fill in all core fields.");
      return;
    }

    const features = featuresText.split(',').map(f => f.trim()).filter(f => f.length > 0);

    const carData = {
      brand,
      model,
      year: Number(year),
      category,
      price: Number(price),
      transmission,
      fuel,
      seats: Number(seats),
      engine,
      features,
      image: imageUrl,
    };

    if (editingCarId) {
      updateCar(editingCarId, carData);
    } else {
      const newCar = {
        id: generateId('car'),
        ...carData,
        rating: 5.0,
        reviews: 1,
        status: 'Available'
      };
      addCar(newCar);
    }

    setShowAddForm(false);
    setEditingCarId(null);
  };

  const handleDelete = (carId) => {
    if (confirm("Are you sure you want to permanently delete this vehicle from the fleet?")) {
      deleteCar(carId);
    }
  };

  return (
    <div className="admin-view">
      {/* Admin Panel Header */}
      <section className="admin-header-banner">
        <div className="admin-header-container">
          <div className="admin-profile-title">
            <ShieldAlert size={28} className="icon-gold animate-pulse" />
            <div>
              <h1>DRIVELUXE CONTROL CENTER</h1>
              <p>Fleet Analytics & Operations Management</p>
            </div>
          </div>

          <div className="admin-tab-nav">
            <button 
              className={`admin-nav-btn ${adminTab === 'overview' ? 'active' : ''}`}
              onClick={() => setAdminTab('overview')}
            >
              <LayoutDashboard size={16} />
              <span>Overview</span>
            </button>
            <button 
              className={`admin-nav-btn ${adminTab === 'fleet' ? 'active' : ''}`}
              onClick={() => setAdminTab('fleet')}
            >
              <Car size={16} />
              <span>Fleet Manager</span>
            </button>
            <button 
              className={`admin-nav-btn ${adminTab === 'bookings' ? 'active' : ''}`}
              onClick={() => setAdminTab('bookings')}
            >
              <CalendarCheck size={16} />
              <span>Booking Requests ({pendingRequestsCount})</span>
            </button>
          </div>
        </div>
      </section>

      {/* Main Tab Switch */}
      <div className="admin-body-container">
        
        {/* TAB 1: OVERVIEW & ANALYTICS */}
        {adminTab === 'overview' && (
          <div className="admin-tab-overview">
            {/* KPI Cards Grid */}
            <div className="kpi-grid">
              <div className="kpi-card">
                <span className="kpi-label">Gross Revenue</span>
                <span className="kpi-value">{formatCurrency(totalRevenue)}</span>
                <span className="kpi-meta text-green">12.5% increase</span>
              </div>
              <div className="kpi-card">
                <span className="kpi-label">Fleet Utilization</span>
                <span className="kpi-value">{fleetUtilizationRate}%</span>
                <span className="kpi-meta text-muted">
                  {rentedCarsCount} active / {fleetSize - maintenanceCarsCount} ready
                </span>
              </div>
              <div className="kpi-card">
                <span className="kpi-label">Active Rentals</span>
                <span className="kpi-value">{activeBookingsCount}</span>
                <span className="kpi-meta text-gold">{pendingRequestsCount} pending requests</span>
              </div>
              <div className="kpi-card">
                <span className="kpi-label">Fleet Status Breakdown</span>
                <div className="fleet-ratio-row">
                  <span className="text-green" title="Available">{availableCarsCount} Available</span>
                  <span className="text-blue" title="Rented">{rentedCarsCount} Rented</span>
                  <span className="text-gold" title="Maintenance">{maintenanceCarsCount} Service</span>
                </div>
              </div>
            </div>

            {/* Charts Section */}
            <div className="admin-charts-row">
              <div className="chart-card-box">
                <div className="chart-box-header">
                  <h4>Revenue Trends (Last 7 Days)</h4>
                </div>
                <RevenueChart data={revenueTrendData} />
              </div>
              <div className="chart-card-box">
                <div className="chart-box-header">
                  <h4>Reservations By Category</h4>
                </div>
                <CategoryBarChart data={barChartData} />
              </div>
            </div>

            {/* Recent Orders log */}
            <div className="recent-orders-card">
              <div className="recent-header-row">
                <h4>Recent Reservation Requests</h4>
                <button className="text-link-btn" onClick={() => setAdminTab('bookings')}>
                  View all requests →
                </button>
              </div>
              
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Ref ID</th>
                    <th>Customer</th>
                    <th>Date Interval</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.slice(0, 3).map((b) => (
                    <tr key={b.id}>
                      <td><strong>{b.id}</strong></td>
                      <td>{b.customerName}</td>
                      <td>{b.pickupDate} to {b.dropoffDate}</td>
                      <td>{formatCurrency(b.totalPrice)}</td>
                      <td>
                        <span className={`status-badge-mini ${b.status.toLowerCase()}`}>
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 2: FLEET MANAGER (CRUD) */}
        {adminTab === 'fleet' && (
          <div className="admin-tab-fleet">
            <div className="fleet-manager-header-row">
              <h3>Active Vehicle Fleet ({cars.length} total)</h3>
              <button className="btn-add-car" onClick={openAddForm}>
                <Plus size={16} />
                <span>Add Fleet Vehicle</span>
              </button>
            </div>

            {/* Add / Edit Form Modal */}
            {showAddForm && (
              <div className="modal-overlay">
                <div className="crud-form-card">
                  <div className="modal-header">
                    <h2>{editingCarId ? 'Edit Vehicle Profile' : 'Add New Fleet Vehicle'}</h2>
                    <button className="modal-close-btn" onClick={() => setShowAddForm(false)}>×</button>
                  </div>
                  
                  <form onSubmit={handleFormSubmit} className="crud-form">
                    <div className="form-row-2">
                      <div className="wizard-group">
                        <label className="wizard-label">Brand / Manufacturer</label>
                        <input 
                          type="text" 
                          placeholder="e.g. Porsche, Tesla" 
                          value={brand} 
                          onChange={(e) => setBrand(e.target.value)} 
                          required 
                          className="wizard-input"
                        />
                      </div>
                      <div className="wizard-group">
                        <label className="wizard-label">Model Name</label>
                        <input 
                          type="text" 
                          placeholder="e.g. 911 Carrera S" 
                          value={model} 
                          onChange={(e) => setModel(e.target.value)} 
                          required 
                          className="wizard-input"
                        />
                      </div>
                    </div>

                    <div className="form-row-3">
                      <div className="wizard-group">
                        <label className="wizard-label">Year</label>
                        <input 
                          type="number" 
                          value={year} 
                          onChange={(e) => setYear(e.target.value)} 
                          required 
                          className="wizard-input"
                        />
                      </div>
                      <div className="wizard-group">
                        <label className="wizard-label">Category</label>
                        <select 
                          value={category} 
                          onChange={(e) => setCategory(e.target.value)}
                          className="wizard-input"
                        >
                          <option value="sports">Sports</option>
                          <option value="electric">Electric</option>
                          <option value="luxury">Luxury</option>
                          <option value="suv">SUV</option>
                          <option value="economy">Economy</option>
                        </select>
                      </div>
                      <div className="wizard-group">
                        <label className="wizard-label">Daily Price ($)</label>
                        <input 
                          type="number" 
                          value={price} 
                          onChange={(e) => setPrice(e.target.value)} 
                          required 
                          className="wizard-input"
                        />
                      </div>
                    </div>

                    <div className="form-row-3">
                      <div className="wizard-group">
                        <label className="wizard-label">Transmission</label>
                        <select 
                          value={transmission} 
                          onChange={(e) => setTransmission(e.target.value)}
                          className="wizard-input"
                        >
                          <option value="Automatic">Automatic</option>
                          <option value="Manual">Manual</option>
                        </select>
                      </div>
                      <div className="wizard-group">
                        <label className="wizard-label">Fuel Source</label>
                        <select 
                          value={fuel} 
                          onChange={(e) => setFuel(e.target.value)}
                          className="wizard-input"
                        >
                          <option value="Gasoline">Gasoline</option>
                          <option value="Diesel">Diesel</option>
                          <option value="Electric">Electric</option>
                          <option value="Hybrid">Hybrid</option>
                        </select>
                      </div>
                      <div className="wizard-group">
                        <label className="wizard-label">Seats Count</label>
                        <input 
                          type="number" 
                          value={seats} 
                          onChange={(e) => setSeats(e.target.value)} 
                          required 
                          className="wizard-input"
                        />
                      </div>
                    </div>

                    <div className="wizard-group">
                      <label className="wizard-label">Engine Specifications</label>
                      <input 
                        type="text" 
                        placeholder="e.g. 3.0L Flat-6 Twin-Turbo" 
                        value={engine} 
                        onChange={(e) => setEngine(e.target.value)} 
                        required 
                        className="wizard-input"
                      />
                    </div>

                    <div className="wizard-group">
                      <label className="wizard-label">Features list (comma separated)</label>
                      <input 
                        type="text" 
                        placeholder="Leather Seats, Autopilot, Heated Seats" 
                        value={featuresText} 
                        onChange={(e) => setFeaturesText(e.target.value)} 
                        className="wizard-input"
                      />
                    </div>

                    <div className="wizard-group">
                      <label className="wizard-label">Image URL</label>
                      <input 
                        type="url" 
                        placeholder="https://images.unsplash.com/..." 
                        value={imageUrl} 
                        onChange={(e) => setImageUrl(e.target.value)} 
                        required 
                        className="wizard-input"
                      />
                    </div>

                    <div className="wizard-footer-actions">
                      <button type="button" className="btn-cancel" onClick={() => setShowAddForm(false)}>Cancel</button>
                      <button type="submit" className="btn-submit">
                        {editingCarId ? 'Save Changes' : 'Publish Car'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* Fleet CRUD Table */}
            <div className="fleet-crud-table-card">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Vehicle</th>
                    <th>Category</th>
                    <th>Daily Rate</th>
                    <th>Specifications</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {cars.map((car) => (
                    <tr key={car.id}>
                      <td>
                        <div className="table-car-identity">
                          <img src={car.image} alt={car.model} className="table-car-thumb" />
                          <div>
                            <strong>{car.brand} {car.model}</strong>
                            <br />
                            <small className="text-muted">{car.year} | Ref: {car.id}</small>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`status-badge-mini ${car.category}`}>
                          {car.category.toUpperCase()}
                        </span>
                      </td>
                      <td><strong>{formatCurrency(car.price)}</strong></td>
                      <td>
                        <small>{car.engine}</small>
                        <br />
                        <small className="text-muted">{car.transmission} | {car.fuel}</small>
                      </td>
                      <td>
                        <select 
                          value={car.status} 
                          onChange={(e) => updateCar(car.id, { status: e.target.value })}
                          className={`table-status-select ${car.status.toLowerCase()}`}
                        >
                          <option value="Available">Available</option>
                          <option value="Rented">Rented</option>
                          <option value="Maintenance">Maintenance</option>
                        </select>
                      </td>
                      <td>
                        <div className="table-row-actions">
                          <button className="btn-table-edit" onClick={() => openEditForm(car)} title="Edit Vehicle">
                            <Edit2 size={14} />
                          </button>
                          <button className="btn-table-delete" onClick={() => handleDelete(car.id)} title="Delete Vehicle">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 3: BOOKING MANAGEMENT */}
        {adminTab === 'bookings' && (
          <div className="admin-tab-bookings">
            <h3>Customer Booking Requests ({bookings.length} reservations total)</h3>
            
            <div className="bookings-request-table-card">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Ref ID</th>
                    <th>Client Profile</th>
                    <th>Vehicle Details</th>
                    <th>Dates & Duration</th>
                    <th>Charges</th>
                    <th>Status</th>
                    <th>Admin Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => {
                    const car = cars.find(c => c.id === b.carId) || {};
                    return (
                      <tr key={b.id}>
                        <td><strong>{b.id}</strong></td>
                        <td>
                          <strong>{b.customerName}</strong>
                          <br />
                          <small className="text-muted">{b.customerEmail}</small>
                        </td>
                        <td>
                          <strong>{car.brand || 'Unknown'} {car.model || 'Removed'}</strong>
                          <br />
                          <small className="text-muted">Daily: {formatCurrency(car.price || 0)}</small>
                        </td>
                        <td>
                          <small>Pick: {b.pickupDate} @ {b.pickupTime}</small>
                          <br />
                          <small>Drop: {b.dropoffDate} @ {b.dropoffTime}</small>
                          <br />
                          <strong className="text-blue">{b.totalDays} Days</strong>
                        </td>
                        <td>
                          <strong>{formatCurrency(b.totalPrice)}</strong>
                          <br />
                          <small className="text-muted">{b.addOns?.length || 0} Addons</small>
                        </td>
                        <td>
                          <span className={`status-badge-mini ${b.status.toLowerCase()}`}>
                            {b.status}
                          </span>
                        </td>
                        <td>
                          <div className="action-row-buttons">
                            {b.status === 'Pending' && (
                              <>
                                <button 
                                  className="btn-admin-approve"
                                  onClick={() => updateBookingStatus(b.id, 'Approved')}
                                  title="Approve Request"
                                >
                                  <Check size={14} />
                                  <span>Approve</span>
                                </button>
                                <button 
                                  className="btn-admin-reject"
                                  onClick={() => updateBookingStatus(b.id, 'Cancelled')}
                                  title="Reject Request"
                                >
                                  <XCircle size={14} />
                                </button>
                              </>
                            )}

                            {b.status === 'Approved' && (
                              <button 
                                className="btn-admin-activate"
                                onClick={() => updateBookingStatus(b.id, 'Active')}
                                title="Hand over Keys / Start Trip"
                              >
                                <Play size={14} />
                                <span>Start Trip</span>
                              </button>
                            )}

                            {b.status === 'Active' && (
                              <button 
                                className="btn-admin-complete"
                                onClick={() => updateBookingStatus(b.id, 'Completed')}
                                title="Mark Trip Completed"
                              >
                                <Square size={14} />
                                <span>Complete</span>
                              </button>
                            )}

                            {(b.status === 'Pending' || b.status === 'Approved' || b.status === 'Active') && (
                              <button 
                                className="btn-admin-cancel"
                                onClick={() => updateBookingStatus(b.id, 'Cancelled')}
                                title="Cancel Reservation"
                              >
                                <XCircle size={14} />
                                <span>Cancel</span>
                              </button>
                            )}

                            {(b.status === 'Completed' || b.status === 'Cancelled') && (
                              <span className="text-muted small">Archived</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
