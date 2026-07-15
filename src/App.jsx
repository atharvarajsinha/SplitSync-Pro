import { RouterProvider } from 'react-router-dom';
import { router }         from './routes';
import { ThemeProvider }  from './context/ThemeContext';
import { ToastProvider }  from './context/ToastContext';
import { AppProvider }    from './context/AppContext';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AppProvider>
          <RouterProvider router={router} />
        </AppProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
