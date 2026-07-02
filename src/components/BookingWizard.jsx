import { useContext, useState, Fragment } from 'react';
import { AppContext } from '../context/AppContext';
import { calculateDays, calculateInvoice, generateId, formatCurrency } from '../utils/helpers';
import { X, Calendar, MapPin, CreditCard, CheckCircle, Printer } from 'lucide-react';

export default function BookingWizard() {
  const { 
    selectedCarForBooking, 
    closeBookingWizard, 
    createBooking, 
    currentUser, 
    setActivePage,
    wizardPreFillDates
  } = useContext(AppContext);

  const [step, setStep] = useState(1);
  const car = selectedCarForBooking;

  // Step 1: Dates & Locations state
  const [pickupLocation, setPickupLocation] = useState(() => wizardPreFillDates?.pickupLocation || 'JFK International Airport (New York)');
  const [dropoffLocation, setDropoffLocation] = useState(() => wizardPreFillDates?.dropoffLocation || wizardPreFillDates?.pickupLocation || 'JFK International Airport (New York)');
  const [pickupDate, setPickupDate] = useState(() => wizardPreFillDates?.pickupDate || new Date().toISOString().split('T')[0]);
  const [dropoffDate, setDropoffDate] = useState(() => {
    if (wizardPreFillDates?.dropoffDate) {
      return wizardPreFillDates.dropoffDate;
    }
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 3);
    return tomorrow.toISOString().split('T')[0];
  });
  const [pickupTime, setPickupTime] = useState('10:00');
  const [dropoffTime, setDropoffTime] = useState('10:00');
  
  const totalDays = (pickupDate && dropoffDate) ? calculateDays(pickupDate, dropoffDate) : 1;

  // Step 3: Add-ons state
  const [addOns, setAddOns] = useState([]);

  // Step 4: Payment state
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [bookingId, setBookingId] = useState('');



  if (!car) return null;

  // Invoice calculations
  const invoice = calculateInvoice(car.price, totalDays, addOns);

  // Add-on handler
  const toggleAddOn = (addon) => {
    if (addOns.includes(addon)) {
      setAddOns(prev => prev.filter(a => a !== addon));
    } else {
      setAddOns(prev => [...prev, addon]);
    }
  };

  // Input Formatting Helpers
  const handleCardNumberChange = (e) => {
    const value = e.target.value.replace(/\D/g, '').substring(0, 16);
    const formatted = value.match(/.{1,4}/g)?.join(' ') || value;
    setCardNumber(formatted);
  };

  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, '').substring(0, 4);
    if (value.length > 2) {
      value = `${value.substring(0, 2)}/${value.substring(2)}`;
    }
    setCardExpiry(value);
  };

  const handleCvvChange = (e) => {
    setCardCvv(e.target.value.replace(/\D/g, '').substring(0, 3));
  };

  // Submission Flow
  const handleDetailsSubmit = (e) => {
    e.preventDefault();
    if (new Date(pickupDate) > new Date(dropoffDate)) {
      alert("Dropoff date cannot be earlier than pickup date.");
      return;
    }
    setStep(2);
  };

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    if (cardNumber.replace(/\s/g, '').length !== 16) {
      alert("Please enter a valid 16-digit card number.");
      return;
    }
    if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
      alert("Please enter expiry date in MM/YY format.");
      return;
    }
    if (cardCvv.length !== 3) {
      alert("Please enter a 3-digit CVV code.");
      return;
    }

    setIsProcessing(true);

    // Simulate payment transaction
    setTimeout(() => {
      const generatedId = generateId('bk');
      setBookingId(generatedId);

      const finalBooking = {
        id: generatedId,
        carId: car.id,
        customerName: cardName,
        customerEmail: currentUser.email,
        pickupLocation,
        dropoffLocation,
        pickupDate,
        dropoffDate,
        pickupTime,
        dropoffTime,
        totalDays,
        basePrice: invoice.basePrice,
        addOnPrice: invoice.addOnPrice,
        taxPrice: invoice.taxPrice,
        totalPrice: invoice.totalPrice,
        addOns,
        status: 'Pending', // default to pending state
        paymentDetails: {
          cardholder: cardName,
          cardNumber: `**** **** **** ${cardNumber.substring(cardNumber.length - 4)}`,
          expiry: cardExpiry
        }
      };

      createBooking(finalBooking);
      setIsProcessing(false);
      setStep(5); // Show invoice success page
    }, 1800);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleCloseAndRedirect = () => {
    closeBookingWizard();
    setActivePage('bookings');
  };

  return (
    <div className="modal-overlay">
      <div className="booking-modal-card">
        {/* Modal Header */}
        <div className="modal-header">
          <div className="header-car-info">
            <h2>Book {car.brand} {car.model}</h2>
            <span className="price-tag">{formatCurrency(car.price)}/day</span>
          </div>
          <button className="modal-close-btn" onClick={closeBookingWizard} disabled={isProcessing}>
            <X size={20} />
          </button>
        </div>

        {/* Multi-step progress tracker */}
        {step < 5 && (
          <div className="progress-tracker">
            {[1, 2, 3, 4].map((s) => (
              <Fragment key={s}>
                <div className={`step-node ${step === s ? 'current' : step > s ? 'completed' : ''}`}>
                  {step > s ? '✓' : s}
                </div>
                {s < 4 && <div className={`step-line ${step > s ? 'filled' : ''}`}></div>}
              </Fragment>
            ))}
          </div>
        )}

        {/* Step Content */}
        <div className="modal-body-scrollable">
          
          {/* STEP 1: Dates & Locations */}
          {step === 1 && (
            <form onSubmit={handleDetailsSubmit} className="wizard-form">
              <div className="wizard-group">
                <label className="wizard-label"><MapPin size={14} /> Pickup Location</label>
                <input 
                  type="text" 
                  value={pickupLocation} 
                  onChange={(e) => setPickupLocation(e.target.value)} 
                  required 
                  className="wizard-input"
                />
              </div>

              <div className="wizard-group">
                <label className="wizard-label"><MapPin size={14} /> Dropoff Location</label>
                <input 
                  type="text" 
                  value={dropoffLocation} 
                  onChange={(e) => setDropoffLocation(e.target.value)} 
                  required 
                  className="wizard-input"
                />
              </div>

              <div className="form-row-2">
                <div className="wizard-group">
                  <label className="wizard-label"><Calendar size={14} /> Pickup Date</label>
                  <input 
                    type="date" 
                    value={pickupDate} 
                    min={new Date().toISOString().split('T')[0]}
                    onChange={(e) => setPickupDate(e.target.value)} 
                    required 
                    className="wizard-input"
                  />
                </div>
                <div className="wizard-group">
                  <label className="wizard-label"><Calendar size={14} /> Pickup Time</label>
                  <input 
                    type="time" 
                    value={pickupTime} 
                    onChange={(e) => setPickupTime(e.target.value)} 
                    required 
                    className="wizard-input"
                  />
                </div>
              </div>

              <div className="form-row-2">
                <div className="wizard-group">
                  <label className="wizard-label"><Calendar size={14} /> Dropoff Date</label>
                  <input 
                    type="date" 
                    value={dropoffDate} 
                    min={pickupDate || new Date().toISOString().split('T')[0]}
                    onChange={(e) => setDropoffDate(e.target.value)} 
                    required 
                    className="wizard-input"
                  />
                </div>
                <div className="wizard-group">
                  <label className="wizard-label"><Calendar size={14} /> Dropoff Time</label>
                  <input 
                    type="time" 
                    value={dropoffTime} 
                    onChange={(e) => setDropoffTime(e.target.value)} 
                    required 
                    className="wizard-input"
                  />
                </div>
              </div>

              <div className="wizard-summary-banner">
                <span>Rental Duration:</span>
                <strong>{totalDays} {totalDays === 1 ? 'Day' : 'Days'}</strong>
              </div>

              <div className="wizard-footer-actions">
                <button type="button" className="btn-cancel" onClick={closeBookingWizard}>Cancel</button>
                <button type="submit" className="btn-submit">Continue to Pricing</button>
              </div>
            </form>
          )}

          {/* STEP 2: Review Vehicle & Daily Rates */}
          {step === 2 && (
            <div className="wizard-details-step">
              <div className="car-hero-preview">
                <img src={car.image} alt={car.model} className="car-preview-img" />
                <div className="car-preview-meta">
                  <h3>{car.brand} {car.model}</h3>
                  <p>{car.engine} | {car.transmission} | {car.fuel}</p>
                </div>
              </div>

              <div className="billing-summary-block">
                <h4>Booking Duration Details</h4>
                <div className="billing-row">
                  <span>Pick Up:</span>
                  <span>{pickupLocation} on {pickupDate} @ {pickupTime}</span>
                </div>
                <div className="billing-row">
                  <span>Drop Off:</span>
                  <span>{dropoffLocation} on {dropoffDate} @ {dropoffTime}</span>
                </div>
                <div className="billing-row total-days-row">
                  <span>Total Rental Days:</span>
                  <span>{totalDays} days</span>
                </div>
              </div>

              <div className="wizard-footer-actions">
                <button className="btn-cancel" onClick={() => setStep(1)}>Back</button>
                <button className="btn-submit" onClick={() => setStep(3)}>Continue to Add-Ons</button>
              </div>
            </div>
          )}

          {/* STEP 3: Protection & Service Add-ons */}
          {step === 3 && (
            <div className="wizard-addons-step">
              <h3>Upgrade Your Drive Experience</h3>
              <p className="subtitle">Select additional packages to customize your security and utility.</p>

              <div className="addons-list">
                {[
                  { name: "Comprehensive Insurance", price: 25, desc: "Covers minor scratches, collision damage, and liabilities with $0 deductible." },
                  { name: "GPS Navigator", price: 10, desc: "Garmin interactive navigation device with offline satellite support." },
                  { name: "Child Seat", price: 10, desc: "Safety-tested and certified seats adjusted for age and weight." },
                  { name: "Roadside Assistance", price: 15, desc: "24/7 priority towing, tire change, jumpstart, and lock-out recovery." }
                ].map((addon) => (
                  <div 
                    key={addon.name} 
                    className={`addon-option-item ${addOns.includes(addon.name) ? 'selected' : ''}`}
                    onClick={() => toggleAddOn(addon.name)}
                  >
                    <div className="checkbox-box">
                      <div className={`checkbox-custom ${addOns.includes(addon.name) ? 'checked' : ''}`}></div>
                    </div>
                    <div className="addon-details">
                      <h4>{addon.name}</h4>
                      <p>{addon.desc}</p>
                    </div>
                    <div className="addon-price">
                      <span>{formatCurrency(addon.price)}</span>
                      <small>/ day</small>
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Calculation Breakout Card */}
              <div className="invoice-breakout-card">
                <h4>Invoice Estimation</h4>
                <div className="invoice-line">
                  <span>Daily Rate ({formatCurrency(car.price)} x {totalDays} days)</span>
                  <span>{formatCurrency(invoice.basePrice)}</span>
                </div>
                {invoice.addOnPrice > 0 && (
                  <div className="invoice-line">
                    <span>Selected Add-ons Total</span>
                    <span>{formatCurrency(invoice.addOnPrice)}</span>
                  </div>
                )}
                <div className="invoice-line">
                  <span>Sales Tax & VAT (10%)</span>
                  <span>{formatCurrency(invoice.taxPrice)}</span>
                </div>
                <div className="invoice-divider"></div>
                <div className="invoice-line total-price-line">
                  <span>Estimated Total</span>
                  <span>{formatCurrency(invoice.totalPrice)}</span>
                </div>
              </div>

              <div className="wizard-footer-actions">
                <button className="btn-cancel" onClick={() => setStep(2)}>Back</button>
                <button className="btn-submit" onClick={() => setStep(4)}>Proceed to Checkout</button>
              </div>
            </div>
          )}

          {/* STEP 4: Credit Card Billing Details */}
          {step === 4 && (
            <div className="wizard-payment-step">
              <div className="mini-invoice-sticky">
                <span>Paying:</span>
                <h3>{formatCurrency(invoice.totalPrice)}</h3>
              </div>

              {isProcessing ? (
                <div className="payment-loading-screen">
                  <div className="glowing-spinner"></div>
                  <h3>Processing Transaction...</h3>
                  <p>Verifying secure card authorization channels. Please do not close this window.</p>
                </div>
              ) : (
                <form onSubmit={handlePaymentSubmit} className="payment-card-form">
                  <div className="card-mock-visual">
                    <div className="chip-row">
                      <div className="card-chip"></div>
                      <CreditCard className="card-type-icon" size={24} />
                    </div>
                    <div className="card-num-row">
                      {cardNumber || '•••• •••• •••• ••••'}
                    </div>
                    <div className="card-meta-row">
                      <div className="meta-block">
                        <small>CARDHOLDER</small>
                        <span>{cardName.toUpperCase() || 'YOUR NAME'}</span>
                      </div>
                      <div className="meta-block text-right">
                        <small>EXPIRES</small>
                        <span>{cardExpiry || 'MM/YY'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="wizard-group">
                    <label className="wizard-label">Cardholder Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. Alex Mercer" 
                      value={cardName}
                      onChange={(e) => setCardName(e.target.value)}
                      required 
                      className="wizard-input"
                    />
                  </div>

                  <div className="wizard-group">
                    <label className="wizard-label">Card Number</label>
                    <input 
                      type="text" 
                      placeholder="4111 2222 3333 4444" 
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      required 
                      className="wizard-input"
                    />
                  </div>

                  <div className="form-row-2">
                    <div className="wizard-group">
                      <label className="wizard-label">Expiry Date</label>
                      <input 
                        type="text" 
                        placeholder="MM/YY" 
                        value={cardExpiry}
                        onChange={handleExpiryChange}
                        required 
                        className="wizard-input"
                      />
                    </div>
                    <div className="wizard-group">
                      <label className="wizard-label">CVV / CVC</label>
                      <input 
                        type="password" 
                        placeholder="•••" 
                        value={cardCvv}
                        onChange={handleCvvChange}
                        required 
                        className="wizard-input"
                      />
                    </div>
                  </div>

                  <div className="wizard-footer-actions">
                    <button type="button" className="btn-cancel" onClick={() => setStep(3)}>Back</button>
                    <button type="submit" className="btn-pay">
                      Pay {formatCurrency(invoice.totalPrice)}
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}

          {/* STEP 5: Success Receipt / Invoice Screen */}
          {step === 5 && (
            <div className="wizard-success-step print-area">
              <div className="success-banner text-center hide-on-print">
                <div className="success-icon-wrapper">
                  <CheckCircle size={48} className="check-success-icon" />
                </div>
                <h2>Booking Confirmed!</h2>
                <p>Your payment was authorized successfully. Your booking is under review by our agents.</p>
              </div>

              {/* Invoice Layout */}
              <div className="invoice-receipt-card">
                <div className="receipt-header">
                  <div className="brand-badge-invoice">
                    <h3>DRIVELUXE INVOICE</h3>
                    <span>Booking Ref: <strong>{bookingId}</strong></span>
                  </div>
                  <div className="invoice-meta-right">
                    <span>Date: {new Date().toLocaleDateString()}</span>
                    <span>Status: <strong className="status-pending-txt">PENDING APPROVAL</strong></span>
                  </div>
                </div>

                <div className="receipt-divider"></div>

                <div className="receipt-section grid-2">
                  <div>
                    <h4>Renter Details</h4>
                    <p>Name: <strong>{currentUser.name}</strong></p>
                    <p>Email: {currentUser.email}</p>
                    <p>Payment Source: Visa Ending in {cardNumber.substring(cardNumber.length - 4)}</p>
                  </div>
                  <div>
                    <h4>Vehicle Information</h4>
                    <p>Vehicle: <strong>{car.brand} {car.model} ({car.year})</strong></p>
                    <p>Engine Specs: {car.engine}</p>
                    <p>Transmission: {car.transmission} | Fuel: {car.fuel}</p>
                  </div>
                </div>

                <div className="receipt-section">
                  <h4>Rental Schedule</h4>
                  <div className="grid-2 schedule-box">
                    <div>
                      <h5>Pickup Location & Time</h5>
                      <p>{pickupLocation}</p>
                      <p>Date: <strong>{pickupDate}</strong> @ <strong>{pickupTime}</strong></p>
                    </div>
                    <div>
                      <h5>Dropoff Location & Time</h5>
                      <p>{dropoffLocation}</p>
                      <p>Date: <strong>{dropoffDate}</strong> @ <strong>{dropoffTime}</strong></p>
                    </div>
                  </div>
                </div>

                <div className="receipt-section">
                  <h4>Payment Breakdown</h4>
                  <table className="invoice-table">
                    <thead>
                      <tr>
                        <th>Item Description</th>
                        <th className="text-right">Unit Price</th>
                        <th className="text-right">Quantity</th>
                        <th className="text-right">Total Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>{car.brand} {car.model} Daily Rental Fee</td>
                        <td className="text-right">{formatCurrency(car.price)}</td>
                        <td className="text-right">{totalDays} days</td>
                        <td className="text-right">{formatCurrency(invoice.basePrice)}</td>
                      </tr>
                      {addOns.map((addon) => {
                        const addonRate = addon === "Comprehensive Insurance" ? 25 : addon === "GPS Navigator" ? 10 : addon === "Child Seat" ? 10 : 15;
                        return (
                          <tr key={addon}>
                            <td>Services: {addon} Upgrade</td>
                            <td className="text-right">{formatCurrency(addonRate)}</td>
                            <td className="text-right">{totalDays} days</td>
                            <td className="text-right">{formatCurrency(addonRate * totalDays)}</td>
                          </tr>
                        );
                      })}
                      <tr className="subtotal-row">
                        <td colSpan="3" className="text-right">Subtotal:</td>
                        <td className="text-right">{formatCurrency(invoice.basePrice + invoice.addOnPrice)}</td>
                      </tr>
                      <tr>
                        <td colSpan="3" className="text-right">Sales Tax & Local Surcharge (10%):</td>
                        <td className="text-right">{formatCurrency(invoice.taxPrice)}</td>
                      </tr>
                      <tr className="grand-total-row">
                        <td colSpan="3" className="text-right">Total Charges:</td>
                        <td className="text-right">{formatCurrency(invoice.totalPrice)}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <p className="invoice-terms-footer">
                  Please keep this reference invoice copy for check-in validation. Driving licenses and identity verification checks will be completed at delivery.
                </p>
              </div>

              {/* Action buttons */}
              <div className="wizard-success-actions hide-on-print">
                <button className="btn-print" onClick={handlePrint}>
                  <Printer size={16} />
                  <span>Print Receipt</span>
                </button>
                <button className="btn-submit" onClick={handleCloseAndRedirect}>
                  <span>Manage My Bookings</span>
                </button>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
