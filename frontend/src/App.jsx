import React from 'react';
import { useState, useEffect } from 'react';
import { Shield, UserCircle } from 'lucide-react';
import AdminPortal from './pages/admin/AdminPortal';
import CustomerPortal from './pages/customer/CustomerPortal';
import { getAdminToken, getCustomerToken } from './services/api';

function BankLogo() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="36" height="36" rx="8" fill="url(#grad1)"/>
      <path d="M18 6L8 14V26C8 27.1 8.9 28 10 28H26C27.1 28 28 27.1 28 26V14L18 6Z" fill="white"/>
      <path d="M18 10L12 14V22C12 23.1 12.9 24 14 24H22C23.1 24 24 23.1 24 22V14L18 10Z" fill="#0d9488"/>
      <circle cx="18" cy="17" r="3" fill="white"/>
      <rect x="16" y="21" width="4" height="5" rx="1" fill="white"/>
      <defs>
        <linearGradient id="grad1" x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0d9488"/>
          <stop offset="1" stopColor="#14b8a6"/>
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function App() {
  const path = window.location.pathname;
  const initialArea = path === '/admin' ? '/admin' : '/';
  const [area, setArea] = useState(initialArea);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [isCustomerLoggedIn, setIsCustomerLoggedIn] = useState(false);

  useEffect(() => {
    setIsAdminLoggedIn(!!getAdminToken());
    setIsCustomerLoggedIn(!!getCustomerToken());
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      setArea(path === '/admin' ? '/admin' : '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = (path) => {
    setArea(path);
    window.history.pushState({}, '', path);
  };

  const isLoggedIn = isAdminLoggedIn || isCustomerLoggedIn;

  const getTitle = () => {
    if (area === '/admin') {
      return { icon: Shield, title: 'Admin Portal', subtitle: 'Manage customer accounts' };
    }
    return { icon: UserCircle, title: 'Welcome to Our Bank', subtitle: 'Secure banking services for you' };
  };

  const { icon: Icon, title, subtitle } = getTitle();

  return (
    <div style={{ minHeight: '100vh', background: '#eef3f6' }}>
      <header style={{ 
        background: '#10252e', 
        color: 'white', 
        padding: '16px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <BankLogo />
          <div>
            <strong style={{ fontSize: '1.25rem' }}>yEs Bank of India</strong>
            <span style={{ color: '#b8c9cf', fontSize: '0.9rem', marginLeft: '8px' }}>under RBI</span>
          </div>
        </div>
        
        {isAdminLoggedIn && (
          <button 
            onClick={() => { handleNavigate('/admin'); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 16px',
              border: 'none',
              borderRadius: '8px',
              background: '#176b7a',
              color: 'white',
              fontWeight: '600'
            }}
          >
            <Shield size={18} /> Admin
          </button>
        )}
        
        {isCustomerLoggedIn && !isAdminLoggedIn && (
          <button 
            onClick={() => { handleNavigate('/'); }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 16px',
              border: 'none',
              borderRadius: '8px',
              background: '#176b7a',
              color: 'white',
              fontWeight: '600'
            }}
          >
            <UserCircle size={18} /> Customer
          </button>
        )}
      </header>
      
      {area === '/' ? (
        <CustomerPortal 
          onLogin={() => setIsCustomerLoggedIn(true)} 
          onLogout={() => { setIsCustomerLoggedIn(false); handleNavigate('/'); }} 
        />
      ) : (
        <AdminPortal 
          onLogin={() => setIsAdminLoggedIn(true)} 
          onLogout={() => { setIsAdminLoggedIn(false); handleNavigate('/admin'); }} 
        />
      )}
    </div>
  );
}