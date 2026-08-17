import React, { useState } from 'react';
import { Mail, ArrowLeft, Send, CheckCircle2 } from 'lucide-react';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useAuth } from '../contexts/AuthContext';
import { useNotification } from '../contexts/NotificationContext';
import { getFriendlyAuthErrorMessage } from '../services/auth/authService';

interface ForgotPasswordPageProps {
  onNavigate: (route: string) => void;
}

export const ForgotPasswordPage: React.FC<ForgotPasswordPageProps> = ({ onNavigate }) => {
  const { resetPassword } = useAuth();
  const { success, error: notifyError } = useNotification();

  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [emailError, setEmailError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setEmailError('Email is required');
      return;
    }
    setEmailError('');

    setLoading(true);
    try {
      await resetPassword(email.trim());
      setSent(true);
      success('Password reset link sent to your email.');
    } catch (err: any) {
      console.error('Reset password error:', err);
      const friendly = getFriendlyAuthErrorMessage(err?.code || '');
      setEmailError(friendly);
      notifyError(friendly);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="flex items-center justify-center gap-2.5 mb-6">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-md shadow-indigo-600/20">
            N
          </div>
          <span className="text-2xl font-bold text-slate-900 tracking-tight">
            Nexa<span className="text-indigo-600">CRM</span>
          </span>
        </div>

        <h2 className="text-center text-xl font-bold text-slate-900 tracking-tight">
          Reset your password
        </h2>
        <p className="mt-1 text-center text-xs text-slate-500">
          We'll send a password recovery link to your registered email
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 sm:px-10 rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-200/90">
          {sent ? (
            <div className="text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Check your inbox</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                If an account exists for <strong className="text-slate-900">{email}</strong>, you will receive a password reset link shortly.
              </p>
              <Button
                variant="outline"
                className="w-full mt-4"
                onClick={() => onNavigate('/login')}
              >
                Back to Sign In
              </Button>
            </div>
          ) : (
            <form id="form-forgot-password" onSubmit={handleSubmit} className="space-y-4">
              <Input
                id="input-forgot-email"
                type="email"
                label="Email Address"
                placeholder="you@company.com"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError('');
                }}
                error={emailError}
                leftIcon={<Mail className="w-4 h-4" />}
              />

              <Button
                id="btn-forgot-submit"
                type="submit"
                size="lg"
                className="w-full mt-2"
                isLoading={loading}
                rightIcon={<Send className="w-4 h-4" />}
              >
                Send Reset Link
              </Button>

              <div className="pt-4 text-center">
                <button
                  type="button"
                  onClick={() => onNavigate('/login')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:underline cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Sign In</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
