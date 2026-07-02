import { useContext } from 'react';
import { AppProvider, AppContext } from './context/AppContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import BookingWizard from './components/BookingWizard';
import Home from './views/Home';
import Catalog from './views/Catalog';
import UserBookings from './views/UserBookings';
import AdminDashboard from './views/AdminDashboard';

function MainAppShell() {
  const { activePage, showBookingWizard } = useContext(AppContext);

  // Router based on context state
  const renderActiveView = () => {
    switch (activePage) {
      case 'home':
        return <Home />;
      case 'catalog':
        return <Catalog />;
      case 'bookings':
        return <UserBookings />;
      case 'admin':
        return <AdminDashboard />;
      default:
        return <Home />;
    }
  };

  return (
    <div className="app-shell">
      {/* Dynamic Navigation Bar */}
      <Navbar />
      
      {/* Route Switcher Main Container */}
      <div className="main-layout-container">
        {renderActiveView()}
      </div>

      {/* Premium Footer */}
      <Footer />

      {/* Multi-step Checkout Modal */}
      {showBookingWizard && <BookingWizard />}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainAppShell />
    </AppProvider>
  );
}
