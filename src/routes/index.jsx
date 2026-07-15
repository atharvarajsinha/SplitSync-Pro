import { createBrowserRouter, Navigate } from 'react-router-dom';

// Layouts
import LandingLayout    from '../components/layout/LandingLayout';
import AppLayout        from '../components/layout/AppLayout';
import TripDetailLayout from '../pages/trips/TripDetailLayout';

// Pages
import HomePage       from '../pages/HomePage';
import DashboardPage  from '../pages/DashboardPage';
import TripsPage      from '../pages/trips/TripsPage';
import MembersPage    from '../pages/members/MembersPage';
import ExpensesPage   from '../pages/expenses/ExpensesPage';
import BalancesPage   from '../pages/balances/BalancesPage';
import AnalyticsPage  from '../pages/analytics/AnalyticsPage';
import SettingsPage   from '../pages/SettingsPage';
import ExportPage     from '../pages/ExportPage';

export const router = createBrowserRouter([
  // ── Landing ──────────────────────────────────────────────────────────
  {
    path: '/',
    element: <LandingLayout />,
    children: [
      { index: true, element: <HomePage /> },
    ],
  },

  // ── App shell ─────────────────────────────────────────────────────────
  {
    path: '/app',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/app/dashboard" replace /> },
      { path: 'dashboard', element: <DashboardPage /> },
      // /app/trips/new redirects to /app/trips?new=1 so the modal opens
      { path: 'trips/new', element: <Navigate to="/app/trips?new=1" replace /> },
      { path: 'trips',     element: <TripsPage />     },
      { path: 'settings',  element: <SettingsPage />  },
      { path: 'export',    element: <ExportPage />    },

      // ── Per-trip routes ───────────────────────────────────────────────
      {
        path: 'trips/:tripId',
        element: <TripDetailLayout />,
        children: [
          { index: true,       element: <Navigate to="expenses" replace /> },
          { path: 'expenses',  element: <ExpensesPage />  },
          { path: 'members',   element: <MembersPage />   },
          { path: 'balances',  element: <BalancesPage />  },
          { path: 'analytics', element: <AnalyticsPage /> },
        ],
      },
    ],
  },

  // ── Catch-all ─────────────────────────────────────────────────────────
  { path: '*', element: <Navigate to="/" replace /> },
]);
