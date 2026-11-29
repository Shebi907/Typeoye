import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Mail, Lock, User as UserIcon, Eye, EyeOff, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { GoogleSignInButton, GoogleDivider } from '../../components/auth/GoogleSignInButton';
import { useAuth } from '../../hooks/useAuth';
import { useNoindex } from '../../hooks/useNoindex';
import { getApiErrorDetails } from '../../services/api';

const SECURITY_QUESTIONS = [
  'What is your favorite color?',
  'What is your favorite food?',
  'What was your childhood nickname?',
  "What was your first school's name?",
  'What is your favorite hobby?',
];

export default function Register() {
  useNoindex();
  const location = useLocation();
  const returnTo = new URLSearchParams(location.search).get('redirect');
  const loginLink = returnTo ? `/login?redirect=${encodeURIComponent(returnTo)}` : '/login';
  const { register, isLoading } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [securityQuestion, setSecurityQuestion] = useState(SECURITY_QUESTIONS[0]);
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const clearFieldError = (field: string) =>
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    try {
      await register(username, email, password, securityQuestion, securityAnswer);
    } catch (err: unknown) {
      const details = getApiErrorDetails(err, 'Registration failed');
      if (details.fieldErrors) {
        setFieldErrors(details.fieldErrors);
        // Fields this form cannot show inline (none expected today) still
        // surface in the banner so no server reason is ever swallowed.
        const shown = ['username', 'email', 'password', 'securityAnswer'];
        const unshown = Object.entries(details.fieldErrors)
          .filter(([field]) => !shown.includes(field))
          .map(([, message]) => message);
        setError(unshown.join(' '));
      } else {
        setError(details.message);
      }
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1" style={{ color: 'var(--color-text-primary)' }}>
        Create an account
      </h1>
      <p className="text-sm mb-8" style={{ color: 'var(--color-text-secondary)' }}>
        Start your journey to becoming a faster typist
      </p>

      {error && (
        <div
          className="rounded-input px-4 py-3 text-sm mb-6"
          style={{ backgroundColor: 'rgba(239,68,68,0.08)', color: 'var(--color-error)', border: '1px solid rgba(239,68,68,0.2)' }}
        >
          {error}
        </div>
      )}

      <GoogleSignInButton />
      <GoogleDivider />

      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Username"
          type="text"
          value={username}
          onChange={(e) => {
            setUsername(e.target.value);
            clearFieldError('username');
          }}
          placeholder="typist123"
          prefixIcon={<UserIcon size={16} />}
          error={fieldErrors.username}
          hint="3–20 characters — letters, numbers and underscores only, no spaces"
          required
          autoComplete="username"
        />
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            clearFieldError('email');
          }}
          placeholder="you@example.com"
          prefixIcon={<Mail size={16} />}
          error={fieldErrors.email}
          required
          autoComplete="email"
        />
        <Input
          label="Password"
          type={showPass ? 'text' : 'password'}
          value={password}
          error={fieldErrors.password}
          hint="At least 8 characters"
          onChange={(e) => {
            setPassword(e.target.value);
            clearFieldError('password');
          }}
          placeholder="••••••••"
          prefixIcon={<Lock size={16} />}
          suffixIcon={
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              aria-label={showPass ? 'Hide password' : 'Show password'}
              className="grid place-items-center p-2 rounded-md transition-colors hover:text-[var(--color-text-primary)]"
              style={{ color: 'var(--color-text-muted)' }}
            >
              {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          }
          required
          autoComplete="new-password"
        />

        <div>
          <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--color-text-primary)' }}>
            Security Question
          </label>
          <div
            className="flex items-center gap-2 px-3 rounded-input"
            style={{ border: '1px solid var(--color-border)', background: 'var(--color-card)' }}
          >
            <ShieldCheck size={16} style={{ color: 'var(--color-text-muted)' }} />
            <select
              value={securityQuestion}
              onChange={(e) => setSecurityQuestion(e.target.value)}
              required
              className="w-full bg-transparent py-2.5 text-sm outline-none"
              style={{ color: 'var(--color-text-primary)' }}
            >
              {SECURITY_QUESTIONS.map((q) => (
                <option key={q} value={q}>
                  {q}
                </option>
              ))}
            </select>
          </div>
          <p className="text-xs mt-1.5" style={{ color: 'var(--color-text-muted)' }}>
            Used to recover your account if you forget your password.
          </p>
        </div>

        <Input
          label="Security Answer"
          type="text"
          value={securityAnswer}
          onChange={(e) => {
            setSecurityAnswer(e.target.value);
            clearFieldError('securityAnswer');
          }}
          placeholder="Your answer"
          prefixIcon={<ShieldCheck size={16} />}
          error={fieldErrors.securityAnswer}
          autoComplete="off"
          required
        />

        <Button type="submit" variant="primary" size="lg" loading={isLoading} className="w-full">
          Sign Up Free
        </Button>
      </form>

      <p className="mt-6 text-sm text-center" style={{ color: 'var(--color-text-secondary)' }}>
        Already have an account?{' '}
        <Link to={loginLink} className="font-semibold" style={{ color: 'var(--color-accent-text)' }}>
          Sign in
        </Link>
      </p>
    </div>
  );
}
