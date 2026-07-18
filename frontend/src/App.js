import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/contexts/AuthContext';
import { FamilyProvider } from '@/contexts/FamilyContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { Toaster } from '@/components/ui/sonner';
import ProtectedRoute from '@/components/ProtectedRoute';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Dashboard from '@/pages/Dashboard';
import Expenses from '@/pages/Expenses';
import Income from '@/pages/Income';
import MutualFunds from '@/pages/MutualFunds';
import Stocks from '@/pages/Stocks';
import FixedDeposits from '@/pages/FixedDeposits';
import PPF from '@/pages/PPF';
import Goals from '@/pages/Goals';
import Transactions from '@/pages/Transactions';
import Loans from '@/pages/Loans';
import Insurance from '@/pages/Insurance';
import RealEstate from '@/pages/RealEstate';
import Gold from '@/pages/Gold';
import Reports from '@/pages/Reports';
import Analytics from '@/pages/Analytics';
import Notifications from '@/pages/Notifications';
import Calculators from '@/pages/Calculators';
import '@/App.css';

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false, retry: 1 } },
});

const routes = [
  { path: '/dashboard', Component: Dashboard },
  { path: '/expenses', Component: Expenses },
  { path: '/income', Component: Income },
  { path: '/mutual-funds', Component: MutualFunds },
  { path: '/stocks', Component: Stocks },
  { path: '/fd', Component: FixedDeposits },
  { path: '/ppf', Component: PPF },
  { path: '/goals', Component: Goals },
  { path: '/transactions', Component: Transactions },
  { path: '/loans', Component: Loans },
  { path: '/insurance', Component: Insurance },
  { path: '/real-estate', Component: RealEstate },
  { path: '/gold', Component: Gold },
  { path: '/reports', Component: Reports },
  { path: '/analytics', Component: Analytics },
  { path: '/notifications', Component: Notifications },
  { path: '/calculators', Component: Calculators },
];

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <FamilyProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              {routes.map(({ path, Component }) => (
                <Route
                  key={path}
                  path={path}
                  element={<ProtectedRoute><Component /></ProtectedRoute>}
                />
              ))}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                background: '#0C1310',
                color: '#FFFFFF',
                border: '1px solid rgba(255,255,255,0.1)',
              },
            }}
          />
        </FamilyProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
