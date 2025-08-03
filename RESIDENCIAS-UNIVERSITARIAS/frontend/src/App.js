import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect } from 'react';
import Login from './components/Login';
import Register from './components/Register';
import Home from './components/Home';
import DebugArrendador from './components/DebugArrendador';

// Providers
import QueryProvider from './providers/QueryProvider';
import CustomMantineProvider from './providers/MantineProvider';

// Estilos
import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import './styles/index.css';

function App() {
  // Inicializar tema al cargar la aplicación
  useEffect(() => {
    const root = document.documentElement;
    // Solo tema claro disponible
    root.classList.add('light-theme');
    root.classList.remove('dark-theme');
  }, []);

  return (
    <QueryProvider>
      <CustomMantineProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/home" element={<Home />} />
            <Route path="/debug" element={<DebugArrendador />} />
            <Route path="*" element={<Login />} />
          </Routes>
        </BrowserRouter>
      </CustomMantineProvider>
    </QueryProvider>
  );
}

export default App;
