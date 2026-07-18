import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Wallet } from '@phosphor-icons/react';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await register(email, password, name);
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
          <p className="text-[#9CA3AF] text-sm">Start managing your family's wealth</p>
        </div>

        <div className="bg-[#0C1310]/60 backdrop-blur-2xl border border-white/5 rounded-2xl p-8 shadow-xl">
          <h2 className="text-2xl font-medium mb-6 text-white" style={{fontFamily: 'Outfit'}}>Create Account</h2>
          
          {error && (
            <div className="bg-[#F43F5E]/10 border border-[#F43F5E]/20 text-[#F43F5E] px-4 py-3 rounded-lg mb-6 text-sm" data-testid="register-error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label htmlFor="name" className="text-[#9CA3AF] text-xs uppercase tracking-wider mb-2 block">Full Name</Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                required
                data-testid="register-name-input"
                className="bg-[#0C1310] border-white/5 text-white placeholder:text-[#6B7280] focus:border-[#FBBF24] focus:ring-[#FBBF24]"
              />
            </div>

            <div>
              <Label htmlFor="email" className="text-[#9CA3AF] text-xs uppercase tracking-wider mb-2 block">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john@example.com"
                required
                data-testid="register-email-input"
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
                data-testid="register-password-input"
                className="bg-[#0C1310] border-white/5 text-white placeholder:text-[#6B7280] focus:border-[#FBBF24] focus:ring-[#FBBF24]"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              data-testid="register-submit-button"
              className="w-full bg-[#FBBF24] hover:bg-[#F59E0B] text-[#060908] font-medium py-6 rounded-xl transition-colors"
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-[#9CA3AF] text-sm">
              Already have an account?{' '}
              <Link to="/login" className="text-[#FBBF24] hover:text-[#F59E0B] transition-colors" data-testid="login-link">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
