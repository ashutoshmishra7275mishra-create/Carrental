/* eslint-disable react-refresh/only-export-components */
import { createContext, useState, useEffect } from 'react';
import { initialCars, initialBookings } from '../data/initialData';

export const AppContext = createContext();

export const AppProvider = ({ children }) => {
  // Load initial state from localStorage or seed data
  const [cars, setCars] = useState(() => {
    const saved = localStorage.getItem('driveluxe_cars');
    return saved ? JSON.parse(saved) : initialCars;
  });

  const [bookings, setBookings] = useState(() => {
    const saved = localStorage.getItem('driveluxe_bookings');
    return saved ? JSON.parse(saved) : initialBookings;
  });

  const [activePage, setActivePage] = useState('home'); // home, catalog, bookings, admin
  const [currentUser, setCurrentUser] = useState({
    name: 'Alex Mercer',
    email: 'alex.mercer@gmail.com',
    role: 'customer' // customer or admin
  });

  // Booking Wizard States
  const [selectedCarForBooking, setSelectedCarForBooking] = useState(null);
  const [showBookingWizard, setShowBookingWizard] = useState(false);
  const [wizardPreFillDates, setWizardPreFillDates] = useState(null);

  // Filters State
  const [filters, setFilters] = useState({
    search: '',
    category: 'all',
    minPrice: 0,
    maxPrice: 300,
    transmission: 'all',
    sort: 'popular' // popular (rating), price-asc, price-desc
  });

  // Save states to localStorage when they change
  useEffect(() => {
    localStorage.setItem('driveluxe_cars', JSON.stringify(cars));
  }, [cars]);

  useEffect(() => {
    localStorage.setItem('driveluxe_bookings', JSON.stringify(bookings));
  }, [bookings]);

  // Car Management Functions
  const addCar = (newCar) => {
    setCars(prevCars => [newCar, ...prevCars]);
  };

  const updateCar = (carId, updatedData) => {
    setCars(prevCars => prevCars.map(car => car.id === carId ? { ...car, ...updatedData } : car));
  };

  const deleteCar = (carId) => {
    setCars(prevCars => prevCars.filter(car => car.id !== carId));
    // Also remove bookings associated with this car if they are not active/completed
    setBookings(prevBookings => prevBookings.filter(b => b.carId !== carId || b.status === 'Completed' || b.status === 'Cancelled'));
  };

  // Booking Management Functions
  const createBooking = (newBooking) => {
    setBookings(prevBookings => [newBooking, ...prevBookings]);
    
    // If booking starts immediately, set car status to Rented
    if (newBooking.status === 'Active') {
      updateCar(newBooking.carId, { status: 'Rented' });
    }
  };

  const updateBookingStatus = (bookingId, status) => {
    // 1. Find the booking to get the associated car ID
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return;

    // 2. Determine new car status based on booking status change
    let newCarStatus = 'Available';
    if (status === 'Active') {
      newCarStatus = 'Rented';
    } else if (status === 'Approved' || status === 'Pending') {
      newCarStatus = 'Available';
    } else if (status === 'Completed' || status === 'Cancelled') {
      newCarStatus = 'Available';
    }

    // 3. Update bookings list state
    setBookings(prevBookings => prevBookings.map(b => b.id === bookingId ? { ...b, status } : b));

    // 4. Update the corresponding car availability state
    setCars(prevCars => prevCars.map(c => c.id === booking.carId ? { ...c, status: newCarStatus } : c));
  };

  const cancelBooking = (bookingId) => {
    const booking = bookings.find(b => b.id === bookingId);
    if (booking) {
      updateBookingStatus(bookingId, 'Cancelled');
    }
  };

  // Toggle user role
  const toggleUserRole = () => {
    setCurrentUser(prev => {
      const newRole = prev.role === 'customer' ? 'admin' : 'customer';
      // Change page context accordingly
      if (newRole === 'admin') {
        setActivePage('admin');
      } else {
        setActivePage('home');
      }
      return {
        ...prev,
        role: newRole,
        name: newRole === 'admin' ? 'System Administrator' : 'Alex Mercer',
        email: newRole === 'admin' ? 'admin@driveluxe.com' : 'alex.mercer@gmail.com'
      };
    });
  };

  const openBookingWizard = (car, preFill = null) => {
    setSelectedCarForBooking(car);
    if (preFill) {
      setWizardPreFillDates(preFill);
    }
    setShowBookingWizard(true);
  };

  const closeBookingWizard = () => {
    setSelectedCarForBooking(null);
    setWizardPreFillDates(null);
    setShowBookingWizard(false);
  };

  return (
    <AppContext.Provider value={{
      cars,
      bookings,
      activePage,
      setActivePage,
      currentUser,
      toggleUserRole,
      selectedCarForBooking,
      showBookingWizard,
      wizardPreFillDates,
      setWizardPreFillDates,
      openBookingWizard,
      closeBookingWizard,
      filters,
      setFilters,
      addCar,
      updateCar,
      deleteCar,
      createBooking,
      updateBookingStatus,
      cancelBooking
    }}>
      {children}
    </AppContext.Provider>
  );
};
