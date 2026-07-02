import { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { formatCurrency } from '../utils/helpers';
import { Calendar, MapPin, XCircle, FileText, CheckCircle, Clock, ArrowLeft, Printer } from 'lucide-react';

export default function UserBookings() {
  const { bookings, cars, currentUser, cancelBooking } = useContext(AppContext);
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  // Filter bookings for the current active user
  const userBookings = bookings.filter(b => b.customerEmail === currentUser.email);

  // Calculate user stats
  const activeBookingsCount = userBookings.filter(b => b.status === 'Active').length;
  const pendingBookingsCount = userBookings.filter(b => b.status === 'Pending').length;
  const completedBookingsCount = userBookings.filter(b => b.status === 'Completed').length;
  const totalSpent = userBookings
    .filter(b => b.status === 'Completed' || b.status === 'Active' || b.status === 'Approved')
    .reduce((sum, b) => sum + b.totalPrice, 0);

  const getStatusClass = (status) => {
    switch (status) {
      case 'Pending': return 'status-pending';
      case 'Approved': return 'status-approved';
      case 'Active': return 'status-active';
      case 'Completed': return 'status-completed';
      default: return 'status-cancelled';
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="bookings-view">
      {/* Profile Header Banner */}
      <section className="profile-banner">
        <div className="profile-banner-container">
          <div className="profile-info-block">
            <div className="avatar-large">
              {currentUser.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <h1>{currentUser.name}</h1>
              <p>Client Member | {currentUser.email}</p>
            </div>
          </div>

          <div className="profile-stats-grid">
            <div className="profile-stat-card">
              <Clock className="icon-blue" size={20} />
              <div>
                <h3>{pendingBookingsCount}</h3>
                <p>Pending Review</p>
              </div>
            </div>
            <div className="profile-stat-card">
              <CheckCircle className="icon-green" size={20} />
              <div>
                <h3>{activeBookingsCount}</h3>
                <p>Active Trips</p>
              </div>
            </div>
            <div className="profile-stat-card">
              <FileText className="icon-gold" size={20} />
              <div>
                <h3>{completedBookingsCount}</h3>
                <p>Trips Completed</p>
              </div>
            </div>
            <div className="profile-stat-card">
              <span>$</span>
              <div>
                <h3>{formatCurrency(totalSpent)}</h3>
                <p>Total Spent</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Bookings List */}
      <section className="bookings-list-container">
        <h2 className="section-title">My Reservation History</h2>
        
        {userBookings.length > 0 ? (
          <div className="bookings-timeline">
            {userBookings.map((booking) => {
              const car = cars.find(c => c.id === booking.carId) || {};
              return (
                <div key={booking.id} className="booking-log-card">
                  {/* Car Image Column */}
                  <div className="booking-log-img-col">
                    {car.image ? (
                      <img src={car.image} alt={car.model} className="booking-car-img" />
                    ) : (
                      <div className="no-img-placeholder">Vehicle Removed</div>
                    )}
                  </div>

                  {/* Details Column */}
                  <div className="booking-log-details-col">
                    <div className="booking-log-title-row">
                      <div>
                        <span className="booking-ref-label">REF: {booking.id}</span>
                        <h3>{car.brand || 'Unknown'} {car.model || 'Vehicle'}</h3>
                      </div>
                      <span className={`status-badge ${getStatusClass(booking.status)}`}>
                        {booking.status.toUpperCase()}
                      </span>
                    </div>

                    <div className="booking-log-schedule-grid">
                      <div className="schedule-item">
                        <MapPin size={14} className="icon-muted" />
                        <div>
                          <strong>Pickup:</strong> {booking.pickupLocation}
                          <br />
                          <span>Date: {booking.pickupDate} @ {booking.pickupTime}</span>
                        </div>
                      </div>
                      <div className="schedule-item">
                        <MapPin size={14} className="icon-muted" />
                        <div>
                          <strong>Dropoff:</strong> {booking.dropoffLocation}
                          <br />
                          <span>Date: {booking.dropoffDate} @ {booking.dropoffTime}</span>
                        </div>
                      </div>
                    </div>

                    {booking.addOns && booking.addOns.length > 0 && (
                      <div className="booking-log-addons">
                        <strong>Selected Upgrades:</strong>
                        <div className="addons-pills-row">
                          {booking.addOns.map(add => (
                            <span key={add} className="addon-pill-mini">{add}</span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions Column */}
                  <div className="booking-log-actions-col">
                    <div className="price-tag-big">
                      <small>Grand Total</small>
                      <h3>{formatCurrency(booking.totalPrice)}</h3>
                      <small className="days-label">({booking.totalDays} Days)</small>
                    </div>

                    <div className="actions-button-group">
                      <button 
                        className="btn-invoice" 
                        onClick={() => setSelectedInvoice({ booking, car })}
                      >
                        <FileText size={14} />
                        <span>Receipt</span>
                      </button>
                      
                      {(booking.status === 'Pending' || booking.status === 'Approved') && (
                        <button 
                          className="btn-cancel-booking"
                          onClick={() => {
                            if (confirm("Are you sure you want to cancel this booking reservation?")) {
                              cancelBooking(booking.id);
                            }
                          }}
                        >
                          <XCircle size={14} />
                          <span>Cancel Ride</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="no-bookings-card text-center">
            <Calendar className="no-bookings-icon" size={48} />
            <h3>No Reservations Found</h3>
            <p>You haven't made any booking reservations yet. Explore our fleet catalog to book your premium drive!</p>
          </div>
        )}
      </section>

      {/* Invoice Viewer Overlay Modal */}
      {selectedInvoice && (
        <div className="modal-overlay">
          <div className="invoice-viewer-card print-area">
            <div className="modal-header hide-on-print">
              <button className="btn-back-modal" onClick={() => setSelectedInvoice(null)}>
                <ArrowLeft size={16} />
                <span>Close Viewer</span>
              </button>
              <button className="btn-print" onClick={handlePrint}>
                <Printer size={16} />
                <span>Print Invoice</span>
              </button>
            </div>

            <div className="invoice-receipt-card">
              <div className="receipt-header">
                <div className="brand-badge-invoice">
                  <h3>DRIVELUXE INVOICE</h3>
                  <span>Booking Ref: <strong>{selectedInvoice.booking.id}</strong></span>
                </div>
                <div className="invoice-meta-right">
                  <span>Date Issued: {new Date().toLocaleDateString()}</span>
                  <span>Status: <strong className={getStatusClass(selectedInvoice.booking.status)}>{selectedInvoice.booking.status.toUpperCase()}</strong></span>
                </div>
              </div>

              <div className="receipt-divider"></div>

              <div className="receipt-section grid-2">
                <div>
                  <h4>Renter Profile</h4>
                  <p>Name: <strong>{currentUser.name}</strong></p>
                  <p>Email: {currentUser.email}</p>
                  <p>Payment Source: {selectedInvoice.booking.paymentDetails?.cardNumber || 'Visa Card'}</p>
                </div>
                <div>
                  <h4>Vehicle Specifications</h4>
                  <p>Vehicle: <strong>{selectedInvoice.car.brand} {selectedInvoice.car.model} ({selectedInvoice.car.year})</strong></p>
                  <p>Engine: {selectedInvoice.car.engine}</p>
                  <p>Specs: {selectedInvoice.car.transmission} | Fuel: {selectedInvoice.car.fuel}</p>
                </div>
              </div>

              <div className="receipt-section">
                <h4>Rental Schedule</h4>
                <div className="grid-2 schedule-box">
                  <div>
                    <h5>Pickup Node</h5>
                    <p>{selectedInvoice.booking.pickupLocation}</p>
                    <p>Schedule: <strong>{selectedInvoice.booking.pickupDate}</strong> @ <strong>{selectedInvoice.booking.pickupTime}</strong></p>
                  </div>
                  <div>
                    <h5>Dropoff Node</h5>
                    <p>{selectedInvoice.booking.dropoffLocation}</p>
                    <p>Schedule: <strong>{selectedInvoice.booking.dropoffDate}</strong> @ <strong>{selectedInvoice.booking.dropoffTime}</strong></p>
                  </div>
                </div>
              </div>

              <div className="receipt-section">
                <h4>Payment Breakdown</h4>
                <table className="invoice-table">
                  <thead>
                    <tr>
                      <th>Description</th>
                      <th className="text-right">Unit Price</th>
                      <th className="text-right">Duration</th>
                      <th className="text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>{selectedInvoice.car.brand} {selectedInvoice.car.model} Base Rent</td>
                      <td className="text-right">{formatCurrency(selectedInvoice.car.price)}</td>
                      <td className="text-right">{selectedInvoice.booking.totalDays} Days</td>
                      <td className="text-right">{formatCurrency(selectedInvoice.booking.basePrice)}</td>
                    </tr>
                    {selectedInvoice.booking.addOns.map((add) => {
                      const rate = add === "Comprehensive Insurance" ? 25 : add === "GPS Navigator" ? 10 : add === "Child Seat" ? 10 : 15;
                      return (
                        <tr key={add}>
                          <td>Additional Upgrade: {add}</td>
                          <td className="text-right">{formatCurrency(rate)}</td>
                          <td className="text-right">{selectedInvoice.booking.totalDays} Days</td>
                          <td className="text-right">{formatCurrency(rate * selectedInvoice.booking.totalDays)}</td>
                        </tr>
                      );
                    })}
                    <tr className="subtotal-row">
                      <td colSpan="3" className="text-right">Subtotal charges:</td>
                      <td className="text-right">{formatCurrency(selectedInvoice.booking.basePrice + selectedInvoice.booking.addOnPrice)}</td>
                    </tr>
                    <tr>
                      <td colSpan="3" className="text-right">Local Surcharge (10% VAT):</td>
                      <td className="text-right">{formatCurrency(selectedInvoice.booking.taxPrice)}</td>
                    </tr>
                    <tr className="grand-total-row">
                      <td colSpan="3" className="text-right">Net Charged Amount:</td>
                      <td className="text-right">{formatCurrency(selectedInvoice.booking.totalPrice)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p className="invoice-terms-footer">
                This is a computer generated copy. No physical signatures required. Deliveries will require active driver license validation.
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
