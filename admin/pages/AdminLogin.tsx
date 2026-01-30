import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AdminInput from '../components/AdminInput';
import AdminButton from '../components/AdminButton';
import { FENRIZ_LOGO_URL } from '../../constants';

const AdminLogin: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
      navigate('/admin/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-6">
      {/* Background gradient */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-accent/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-12">
          <img src={FENRIZ_LOGO_URL} alt="Fenriz" className="h-12 w-auto mx-auto mb-4" />
          <h1 className="text-2xl font-black tracking-tighter uppercase">Admin Panel</h1>
          <p className="text-secondary text-sm mt-2">Sign in to manage your gym</p>
        </div>

        {/* Login form */}
        <div className="bg-[#0f0f0f] border border-subtle p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="flex items-center space-x-3 bg-red-900/30 border border-red-800 p-4">
                <AlertCircle className="text-red-400 shrink-0" size={20} />
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            <AdminInput
              label="Email Address"
              type="email"
              name="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@fenriz-gym.com"
              icon={<Mail size={18} />}
              required
              autoFocus
            />

            <AdminInput
              label="Password"
              type="password"
              name="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              icon={<Lock size={18} />}
              required
            />

            <AdminButton
              type="submit"
              size="lg"
              isLoading={isLoading}
              className="w-full"
            >
              Sign In
            </AdminButton>
          </form>

          <div className="mt-8 pt-6 border-t border-subtle">
            <p className="text-[10px] text-secondary text-center tracking-wide">
              Demo credentials: admin@fenriz-gym.com / Admin123!
            </p>
          </div>
        </div>

        {/* Back to site link */}
        <div className="text-center mt-8">
          <a
            href="/"
            className="text-[10px] font-bold tracking-[0.2em] uppercase text-secondary hover:text-accent transition-colors"
          >
            Back to Website
          </a>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
