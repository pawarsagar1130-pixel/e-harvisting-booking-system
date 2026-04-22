import React, { createContext, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';
import Login from './components/Login';
import FarmerDashboard from './components/FarmerDashboard';
import ProviderDashboard from './components/ProviderDashboard';
import AdminDashboard from './components/AdminDashboard';

// Contexts
// Contexts
export const AuthContext = createContext();
export const UIContext = createContext();

// Toast Component
const ToastManager = ({ toasts }) => (
  <div className="toast-container">
    {toasts.map(t => (
      <div key={t.id} className={`toast-message ${t.type || ''}`}>
        {t.message}
      </div>
    ))}
  </div>
);

// Mock components (Will replace with actual ones)
const Navbar = ({ toggleDarkMode, isDark, toggleLanguage, language }) => {
  const token = localStorage.getItem('access_token');
  const role = localStorage.getItem('user_role') || 'User';

  return (
    <nav className="navbar navbar-expand-lg navbar-custom px-4 d-flex justify-content-between align-items-center sticky-top">
      <Link className="navbar-brand m-0 d-flex align-items-center gap-2" to="/">
        <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'linear-gradient(135deg, var(--primary-green), var(--dark-green))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>
          H
        </div>
        Online Harvesting Booking System
      </Link>

      <div className="d-flex align-items-center gap-3">
        <button className="btn btn-sm btn-outline-secondary border-0 d-flex align-items-center gap-1" onClick={toggleDarkMode} style={{ borderRadius: '20px' }}>
          {isDark ? '☀️ Light' : '🌙 Dark'}
        </button>
        <button className="btn btn-sm btn-outline-secondary border-0 fw-bold" onClick={toggleLanguage} style={{ borderRadius: '20px' }}>
          {language === 'EN' ? 'मराठी' : 'EN'}
        </button>

        {token && (
          <div className="d-flex align-items-center gap-3 border-start ps-3 ms-2">
            <div className="d-none d-md-flex flex-column align-items-end">
              <span className="small fw-bold text-dark lh-1 m-0">{role}</span>
              <span className="small text-muted" style={{ fontSize: '0.7rem' }}>Logged in</span>
            </div>
            <div className="rounded-circle bg-success text-white d-flex align-items-center justify-content-center fw-bold shadow-sm" style={{ width: '36px', height: '36px' }}>
              {role.charAt(0)}
            </div>
            <button className="btn btn-outline-danger btn-sm rounded-pill px-3 fw-bold" onClick={() => {
              localStorage.clear();
              window.location.href = '/login';
            }}>Logout</button>
          </div>
        )}
      </div>
    </nav>
  );
};

const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('access_token');
  if (!token) return <Navigate to="/login" />;

  try {
    const decoded = jwtDecode(token);
    // Assuming backend returns role in the JWT or we store user object in localStorage
    const userRole = localStorage.getItem('user_role') || 'FARMER';
    if (allowedRoles && !allowedRoles.includes(userRole)) {
      return <Navigate to="/" />;
    }
    return children;
  } catch (error) {
    return <Navigate to="/login" />;
  }
};

function App() {
  const [user, setUser] = useState(null);

  // UI State
  const [isDark, setIsDark] = useState(false);
  const [language, setLanguage] = useState('EN');
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    if (isDark) document.body.classList.add('dark');
    else document.body.classList.remove('dark');
  }, [isDark]);

  const toggleDarkMode = () => setIsDark(!isDark);
  const toggleLanguage = () => setLanguage(lang => lang === 'EN' ? 'MR' : 'EN');

  const showToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setUser({
          ...decoded,
          role: localStorage.getItem('user_role')
        });
      } catch (e) {
        console.error("Invalid token");
        localStorage.removeItem('access_token');
      }
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser }}>
      <UIContext.Provider value={{ isDark, language, showToast }}>
        <Router>
          <div className="app-container">
            <Navbar toggleDarkMode={toggleDarkMode} isDark={isDark} toggleLanguage={toggleLanguage} language={language} />
            <ToastManager toasts={toasts} />
            <div className="main-content">
              <Routes>
                <Route path="/" element={<Navigate to="/login" />} />
                <Route path="/login" element={<Login />} />

                <Route path="/farmer/*" element={
                  <ProtectedRoute allowedRoles={['FARMER']}>
                    <FarmerDashboard />
                  </ProtectedRoute>
                } />

                <Route path="/provider/*" element={
                  <ProtectedRoute allowedRoles={['PROVIDER']}>
                    <ProviderDashboard />
                  </ProtectedRoute>
                } />

                <Route path="/admin/*" element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminDashboard />
                  </ProtectedRoute>
                } />

              </Routes>
            </div>
          </div>
        </Router>
      </UIContext.Provider>
    </AuthContext.Provider>
  );
}

export default App;
