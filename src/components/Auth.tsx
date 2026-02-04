import { useState } from 'react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Card } from './ui/Card';
import { loginUser, registerUser } from '@/lib/storage';
import { User } from '@/types';
import { FileSpreadsheet, LogIn, UserPlus } from 'lucide-react';

interface AuthProps {
  onLogin: (user: User) => void;
  onToast: (type: 'success' | 'error' | 'info', message: string) => void;
}

export function Auth({ onLogin, onToast }: AuthProps) {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ username?: string; password?: string; confirmPassword?: string }>({});

  const validateForm = () => {
    const newErrors: typeof errors = {};
    
    if (!username.trim()) {
      newErrors.username = 'Username is required';
    } else if (username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    }
    
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    
    if (tab === 'register' && password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    
    try {
      if (tab === 'login') {
        const result = await loginUser(username, password);
        if (result.success && result.user) {
          onToast('success', 'Welcome back, ' + result.user.username + '!');
          onLogin(result.user);
        } else {
          onToast('error', result.message);
        }
      } else {
        const result = await registerUser(username, password);
        if (result.success) {
          onToast('success', 'Account created! Please login.');
          setTab('login');
          setPassword('');
          setConfirmPassword('');
        } else {
          onToast('error', result.message);
        }
      }
    } catch (error) {
      onToast('error', 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8 animate-fadeIn">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500 to-green-600 shadow-lg shadow-green-500/25 mb-4">
            <FileSpreadsheet className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">GST Reporter Pro</h1>
          <p className="text-slate-400">Complete GST Compliance Reporting Tool</p>
        </div>
        
        <Card className="animate-fadeIn" style={{ animationDelay: '100ms' }}>
          {/* Tabs */}
          <div className="flex mb-6 bg-slate-700/50 rounded-lg p-1">
            <button
              onClick={() => { setTab('login'); setErrors({}); }}
              className={`flex-1 py-2.5 px-4 rounded-md text-sm font-medium transition-all ${
                tab === 'login'
                  ? 'bg-green-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => { setTab('register'); setErrors({}); }}
              className={`flex-1 py-2.5 px-4 rounded-md text-sm font-medium transition-all ${
                tab === 'register'
                  ? 'bg-green-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Register
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              error={errors.username}
              autoComplete="username"
            />
            
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              error={errors.password}
              autoComplete={tab === 'login' ? 'current-password' : 'new-password'}
            />
            
            {tab === 'register' && (
              <Input
                label="Confirm Password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                error={errors.confirmPassword}
                autoComplete="new-password"
              />
            )}
            
            <Button
              type="submit"
              loading={loading}
              className="w-full mt-6"
              icon={tab === 'login' ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            >
              {tab === 'login' ? 'Sign In' : 'Create Account'}
            </Button>
          </form>
        </Card>
        
        <p className="text-center text-slate-500 text-sm mt-6 animate-fadeIn" style={{ animationDelay: '200ms' }}>
          Your data is stored securely in your browser
        </p>
      </div>
    </div>
  );
}
