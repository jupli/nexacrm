import React, { useState } from 'react';
import { Mail, Lock, LogIn, ArrowRight, Shield, Sparkles, FileSpreadsheet } from 'lucide-react';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { getFriendlyAuthErrorMessage } from '../services/auth/authService';

interface LoginPageProps {
  onNavigate: (route: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate }) => {
  const { login, switchToTestingDemo } = useAuth();
  const { success, error: notifyError } = useNotification();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [formError, setFormError] = useState('');

  const validate = () => {
    let isValid = true;
    setEmailError('');
    setPasswordError('');
    setFormError('');

    if (!email.trim()) {
      setEmailError('Email is required');
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setEmailError('Please enter a valid email address');
      isValid = false;
    }

    if (!password) {
      setPasswordError('Password is required');
      isValid = false;
    }

    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await login(email.trim(), password);
      success('Logged in successfully. Welcome back!');
      onNavigate('/dashboard');
    } catch (err: any) {
      console.error('Login error:', err);
      const friendlyMsg = getFriendlyAuthErrorMessage(err?.code || '');
      setFormError(friendlyMsg);
      notifyError(friendlyMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleInstantDemo = () => {
    switchToTestingDemo();
    success('Logged into Google Sheets Testing Workspace!');
    onNavigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        {/* Brand header */}
        <div className="flex items-center justify-center gap-2.5 mb-6">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-md shadow-indigo-600/20">
            N
          </div>
          <span className="text-2xl font-bold text-slate-900 tracking-tight">
            Nexa<span className="text-indigo-600">CRM</span>
          </span>
        </div>

        <h2 className="text-center text-xl font-bold text-slate-900 tracking-tight">
          Sign in to your CRM workspace
        </h2>
        <p className="mt-1 text-center text-xs text-slate-500">
          Enter your credentials or test immediately with Google Sheets database
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        {/* Quick Testing Demo Banner */}
        <div className="mb-4 p-3.5 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl flex items-center justify-between shadow-xs">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-emerald-950">Google Sheets Testing Mode</p>
              <p className="text-[11px] text-emerald-700">Test CRM features with instant access</p>
            </div>
          </div>
          <Button
            size="sm"
            variant="primary"
            onClick={handleInstantDemo}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shrink-0 cursor-pointer"
          >
            Launch Test Demo
          </Button>
        </div>

        <div className="bg-white py-8 px-6 sm:px-10 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200/90">
          {formError && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800 animate-in fade-in">
              {formError}
            </div>
          )}

          <form id="form-login" onSubmit={handleSubmit} className="space-y-4">
            <Input
              id="input-login-email"
              type="email"
              label="Email Address"
              placeholder="you@company.com"
              required
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) setEmailError('');
                if (formError) setFormError('');
              }}
              error={emailError}
              leftIcon={<Mail className="w-4 h-4" />}
            />

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-700">
                  Password <span className="text-rose-500">*</span>
                </label>
                <button
                  type="button"
                  onClick={() => onNavigate('/forgot-password')}
                  className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>
              <Input
                id="input-login-password"
                type="password"
                placeholder="••••••••"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (passwordError) setPasswordError('');
                  if (formError) setFormError('');
                }}
                error={passwordError}
                leftIcon={<Lock className="w-4 h-4" />}
              />
            </div>

            <Button
              id="btn-login-submit"
              type="submit"
              size="lg"
              className="w-full mt-2"
              isLoading={loading}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Sign In to Workspace
            </Button>
          </form>

          {/* Registration link */}
          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-600">
              Don't have an organization workspace yet?{' '}
              <button
                id="link-go-to-register"
                onClick={() => onNavigate('/register')}
                className="font-bold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer"
              >
                Create Workspace
              </button>
            </p>
          </div>
        </div>

        {/* Security badge */}
        <div className="mt-6 flex items-center justify-center gap-1.5 text-xs text-slate-500">
          <Shield className="w-4 h-4 text-emerald-600" />
          <span>Google Sheets & REST API Synchronized Database</span>
        </div>
      </div>
    </div>
  );
};
