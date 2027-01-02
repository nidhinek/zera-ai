import React, { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Lock } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { useStore } from '../context/StoreContext';

export function AdminAuthGate({ children }: { children: React.ReactNode }) {
  const { authUser, authLoading, pushToast } = useStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isSupabaseConfigured || !supabase) {
    return <>{children}</>;
  }

  if (authLoading) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-6">
        <p className="font-display text-2xl text-brand">Checking session…</p>
      </div>
    );
  }

  if (authUser) {
    return <>{children}</>;
  }

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      setError('Enter your admin email and password.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const { error: authError } = await supabase!.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) {
        setError(authError.message || 'Invalid email or password.');
        return;
      }
      pushToast('Signed in to Zera Collections Admin.');
    } catch {
      setError('Unable to sign in right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white border border-hairline p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2.5 text-brand mb-3">
          <Lock className="w-5 h-5" />
          <span className="text-xs font-semibold tracking-wide">
            Zera Collections Staff
          </span>
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink leading-tight">
          Admin Sign In
        </h1>
        <p className="mt-1.5 text-sm text-ink-muted leading-relaxed">
          Sign in with your Supabase admin account to manage inventory, orders, banners, and broadcasts.
        </p>

        <form onSubmit={handleLogin} className="mt-6 flex flex-col gap-4">
          <div>
            <label htmlFor="admin-email" className="block text-sm font-semibold text-ink mb-1.5">
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@zeracollections.in"
              className="w-full min-h-[48px] px-4 rounded-xl border border-hairline bg-canvas text-base text-ink focus-visible:outline-2 focus-visible:outline-brand"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-sm font-semibold text-ink mb-1.5"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full min-h-[48px] px-4 rounded-xl border border-hairline bg-canvas text-base text-ink focus-visible:outline-2 focus-visible:outline-brand"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="text-xs font-medium text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 rounded-xl"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[50px] rounded-xl bg-brand hover:bg-brand-hover disabled:opacity-60 text-canvas text-sm font-semibold transition-colors cursor-pointer"
          >
            {submitting ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-hairline text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Customer Storefront</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
