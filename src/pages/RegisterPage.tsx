import React, { useState } from 'react';
import { User, Mail, Lock, Building2, ArrowRight, ShieldCheck, FileSpreadsheet } from 'lucide-react';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { getFriendlyAuthErrorMessage } from '../services/auth/authService';

interface RegisterPageProps {
  onNavigate: (route: string) => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({ onNavigate }) => {
  const { register, switchToTestingDemo } = useAuth();
  const { success, error: notifyError } = useNotification();

  const [fullName, setFullName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const [errors, setErrors] = useState<{
    fullName?: string;
    organizationName?: string;
    email?: string;
    password?: string;
    confirmPassword?: string;
    form?: string;
  }>({});

  const validate = () => {
    const newErrors: typeof errors = {};

    if (!fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!organizationName.trim()) {
      newErrors.organizationName = 'Organization / Agency name is required';
    }

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    if (password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      await register({
        fullName: fullName.trim(),
        organizationName: organizationName.trim(),
        email: email.trim(),
        password,
      });

      success(`Welcome to NexaCRM, ${fullName}! Your organization has been created.`);
      onNavigate('/dashboard');
    } catch (err: any) {
      console.error('Registration error:', err);
      const friendly = getFriendlyAuthErrorMessage(err?.code || '');
      setErrors((prev) => ({ ...prev, form: friendly }));
      notifyError(friendly);
    } finally {
      setLoading(false);
    }
  };

  const handleInstantDemo = () => {
    switchToTestingDemo();
    success('Launched Google Sheets Testing Mode!');
    onNavigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex items-center justify-center gap-2.5 mb-5">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-md shadow-indigo-600/20">
            N
          </div>
          <span className="text-2xl font-bold text-slate-900 tracking-tight">
            Nexa<span className="text-indigo-600">CRM</span>
          </span>
        </div>

        <h2 className="text-center text-xl font-bold text-slate-900 tracking-tight">
          Create your Organization & CRM Account
        </h2>
        <p className="mt-1 text-center text-xs text-slate-500">
          Get started with your sales pipeline and Google Sheets testing database
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        {/* Quick Demo Option */}
        <div className="mb-4 p-3.5 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl flex items-center justify-between shadow-xs">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs font-bold text-emerald-950">Google Sheets Testing Mode</p>
              <p className="text-[11px] text-emerald-700">Skip registration & test immediately</p>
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
          {errors.form && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
              {errors.form}
            </div>
          )}

          <form id="form-register" onSubmit={handleSubmit} className="space-y-3.5">
            <Input
              id="input-reg-fullname"
              label="Full Name"
              placeholder="Sarah Connor"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              error={errors.fullName}
              leftIcon={<User className="w-4 h-4" />}
            />

            <Input
              id="input-reg-orgname"
              label="Organization / Agency Name"
              placeholder="e.g. Apex Growth Agency"
              required
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              error={errors.organizationName}
              leftIcon={<Building2 className="w-4 h-4" />}
              helperText="Creates your isolated organization database"
            />

            <Input
              id="input-reg-email"
              type="email"
              label="Work Email Address"
              placeholder="sarah@apexgrowth.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              leftIcon={<Mail className="w-4 h-4" />}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                id="input-reg-password"
                type="password"
                label="Password"
                placeholder="Min. 8 chars"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={errors.password}
                leftIcon={<Lock className="w-4 h-4" />}
              />
              <Input
                id="input-reg-confirm-password"
                type="password"
                label="Confirm Password"
                placeholder="Repeat password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                error={errors.confirmPassword}
                leftIcon={<Lock className="w-4 h-4" />}
              />
            </div>

            <Button
              id="btn-register-submit"
              type="submit"
              size="lg"
              className="w-full mt-2"
              isLoading={loading}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Initialize Workspace
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center">
            <p className="text-xs text-slate-600">
              Already have an account?{' '}
              <button
                id="link-go-to-login"
                onClick={() => onNavigate('/login')}
                className="font-bold text-indigo-600 hover:text-indigo-800 hover:underline cursor-pointer"
              >
                Sign in here
              </button>
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-center gap-2 text-[11px] text-slate-500">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Google Sheets & REST API Synchronized Database</span>
        </div>
      </div>
    </div>
  );
};
