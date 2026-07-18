import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from '@/contexts/AuthContext';
import { FamilyProvider } from '@/contexts/FamilyContext';
import { Toaster } from '@/components/ui/sonner';
import ProtectedRoute from '@/components/ProtectedRoute';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import Dashboard from '@/pages/Dashboard';
import Expenses from '@/pages/Expenses';
import Income from '@/pages/Income';
import MutualFunds from '@/pages/MutualFunds';
import Stocks from '@/pages/Stocks';
import '@/App.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <FamilyProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/expenses"
                element={
                  <ProtectedRoute>
                    <Expenses />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/income"
                element={
                  <ProtectedRoute>
                    <Income />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/mutual-funds"
                element={
                  <ProtectedRoute>
                    <MutualFunds />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/stocks"
                element={
                  <ProtectedRoute>
                    <Stocks />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/fd"
                element={
                  <ProtectedRoute>
                    <div className="min-h-screen bg-[#060908] flex items-center justify-center text-white">
                      <p>Fixed Deposits - Coming Soon</p>
                    </div>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/goals"
                element={
                  <ProtectedRoute>
                    <div className="min-h-screen bg-[#060908] flex items-center justify-center text-white">
                      <p>Goals - Coming Soon</p>
                    </div>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/insurance"
                element={
                  <ProtectedRoute>
                    <div className="min-h-screen bg-[#060908] flex items-center justify-center text-white">
                      <p>Insurance - Coming Soon</p>
                    </div>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/transactions"
                element={
                  <ProtectedRoute>
                    <div className="min-h-screen bg-[#060908] flex items-center justify-center text-white">
                      <p>Transactions - Coming Soon</p>
                    </div>
                  </ProtectedRoute>
                }
              />
              <Route
                path="/notifications"
                element={
                  <ProtectedRoute>
                    <div className="min-h-screen bg-[#060908] flex items-center justify-center text-white">
                      <p>Notifications - Coming Soon</p>
                    </div>
                  </ProtectedRoute>
                }
              />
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
    </QueryClientProvider>
  );
}

export default App;
