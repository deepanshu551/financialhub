import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Wallet } from '@phosphor-icons/react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#060908] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#FBBF24]/10 mb-4">
            <Wallet size={32} weight="duotone" className="text-[#FBBF24]" />
          </div>
          <h1 className="text-4xl font-light tracking-tight text-white mb-2" style={{fontFamily: 'Outfit'}}>
            Wealth Dashboard
          </h1>
          <p className="text-[#9CA3AF] text-sm">Manage your family's financial future</p>
        </div>

        <div className="bg-[#0C1310]/60 backdrop-blur-2xl border border-white/5 rounded-2xl p-8 shadow-xl">
          <h2 className="text-2xl font-medium mb-6 text-white" style={{fontFamily: 'Outfit'}}>Sign In</h2>
          
          {error && (
            <div className="bg-[#F43F5E]/10 border border-[#F43F5E]/20 text-[#F43F5E] px-4 py-3 rounded-lg mb-6 text-sm" data-testid="login-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label htmlFor="email" className="text-[#9CA3AF] text-xs uppercase tracking-wider mb-2 block">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@wealthdashboard.com"
                required
                data-testid="login-email-input"
                className="bg-[#0C1310] border-white/5 text-white placeholder:text-[#6B7280] focus:border-[#FBBF24] focus:ring-[#FBBF24]"
              />
            </div>

            <div>
              <Label htmlFor="password" className="text-[#9CA3AF] text-xs uppercase tracking-wider mb-2 block">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                data-testid="login-password-input"
                className="bg-[#0C1310] border-white/5 text-white placeholder:text-[#6B7280] focus:border-[#FBBF24] focus:ring-[#FBBF24]"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              data-testid="login-submit-button"
              className="w-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908] font-medium py-6 rounded-xl transition-colors"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-[#9CA3AF] text-sm">
              Don't have an account?{' '}
              <Link to="/register" className="text-[#FBBF24] hover:text-[#F59E0B] transition-colors" data-testid="register-link">
                Sign up
              </Link>
            </p>
          </div>

          <div className="mt-6 pt-6 border-t border-white/5">
            <p className="text-[#6B7280] text-xs text-center">
              Demo: admin@wealthdashboard.com / admin123
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
