import { Outlet } from 'react-router-dom';
import { LandingNavbar } from './Navbar';
import ToastContainer from '../ui/Toast';

export default function LandingLayout() {
  return (
    <div className="min-h-screen bg-white dark:bg-gray-950 text-gray-900 dark:text-gray-100">
      <LandingNavbar />
      <main>
        <Outlet />
      </main>
      <ToastContainer />
    </div>
  );
}
