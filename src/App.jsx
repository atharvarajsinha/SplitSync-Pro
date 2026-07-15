import { RouterProvider } from 'react-router-dom';
import { router }         from './routes';
import { ThemeProvider }  from './context/ThemeContext';
import { PWAProvider }  from './context/PWAContext';
import { ToastProvider }  from './context/ToastContext';
import { AppProvider }    from './context/AppContext';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AppProvider>
          <PWAProvider>
            <RouterProvider router={router} />
          </PWAProvider>
        </AppProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
