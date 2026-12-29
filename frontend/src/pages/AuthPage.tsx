import React, { useState } from 'react';
import { Sparkles, Lock, Mail, User as UserIcon, ArrowRight, ShieldCheck } from 'lucide-react';
<<<<<<< HEAD
import { useAuth } from '../context/AuthContext';
=======
import { DEMO_ACCOUNTS, useAuth } from '../context/AuthContext';
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../services/api';

export function AuthPage() {
  const { login, register } = useAuth();
  const { notify } = useToast();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
<<<<<<< HEAD
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
=======
  const [email, setEmail] = useState('admin@agency.local');
  const [password, setPassword] = useState('ChangeMe123!');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
        notify('Signed in successfully');
      } else if (mode === 'register') {
        await register({ firstName, lastName, email, password });
        notify('Account created & signed in');
      } else {
        const res = await apiRequest('/auth/forgot-password', {
          method: 'POST',
          body: JSON.stringify({ email }),
        });
        notify(res.message || 'Password reset instructions sent', 'info');
        setMode('login');
      }
<<<<<<< HEAD
    } catch (err: unknown) {
      notify(err instanceof Error ? err.message : 'Authentication failed', 'error');
=======
    } catch (err: any) {
      notify(err.message || 'Authentication failed', 'error');
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-950">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 p-12 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-indigo-500 to-pink-500 font-black text-white shadow-lg">
            AP
          </div>
          <div>
            <div className="text-lg font-bold tracking-tight">AutoPost Studio</div>
            <div className="text-xs text-indigo-200/80">Agency Social Media Automation</div>
          </div>
        </div>

        <div className="max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-200">
<<<<<<< HEAD
            <Sparkles className="h-3.5 w-3.5" /> Multi-Client Publishing • Meta Graph API
=======
            <Sparkles className="h-3.5 w-3.5" /> Multi-Client Publishing • Meta & LinkedIn APIs
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
          </div>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight">
            Schedule, approve, and automate every client brand from one command center.
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
<<<<<<< HEAD
            Built with isolated branch workspaces, encrypted OAuth tokens, BullMQ background
=======
            Built with isolated client workspaces, encrypted OAuth tokens, BullMQ background
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
            workers, approval trails, and real-time analytics exports.
          </p>
          <div className="grid grid-cols-3 gap-4 pt-2">
            {[
              ['MySQL + Prisma', 'Source of Truth'],
              ['Redis + BullMQ', 'Zero Missed Posts'],
              ['AES-256-GCM', 'Encrypted Tokens'],
            ].map(([title, sub]) => (
              <div key={title} className="rounded-xl border border-white/10 bg-white/5 p-3.5">
                <div className="text-xs font-bold text-white">{title}</div>
                <div className="mt-0.5 text-[11px] text-slate-400">{sub}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          Official OAuth 2.0 integrations • Zero passwords stored
        </div>
      </div>

      {/* Right Auth Card */}
      <div className="flex w-full items-center justify-center bg-slate-50 p-6 lg:w-1/2">
        <div className="w-full max-w-md space-y-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-xl">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">
              {mode === 'login' && 'Welcome back'}
              {mode === 'register' && 'Create agency account'}
              {mode === 'forgot' && 'Reset your password'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {mode === 'login' && 'Sign in to manage agency clients and scheduled campaigns.'}
              {mode === 'register' && 'Register a new team account to start drafting content.'}
              {mode === 'forgot' && 'Enter your email to receive a password reset link.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">First name</label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
                      className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                      placeholder="Priya"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">Last name</label>
                  <input
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    placeholder="Sharma"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Work Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                  placeholder="you@agency.local"
                />
              </div>
            </div>

            {mode !== 'forgot' && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Send Reset Link'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="flex items-center justify-between text-xs font-medium text-indigo-600">
            {mode !== 'login' ? (
              <button onClick={() => setMode('login')} className="hover:underline">
                Back to Sign In
              </button>
            ) : (
              <button onClick={() => setMode('register')} className="hover:underline">
                Create account
              </button>
            )}
            {mode === 'login' && (
              <button onClick={() => setMode('forgot')} className="text-slate-500 hover:text-indigo-600">
                Forgot password?
              </button>
            )}
          </div>
<<<<<<< HEAD
=======

          {/* Instant Demo Switcher */}
          <div className="border-t border-slate-100 pt-4">
            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              One-Click Demo Access
            </div>
            <div className="grid grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.email}
                  type="button"
                  onClick={() => login(acc.email, acc.password).then(() => notify(`Signed in as ${acc.label}`))}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  <div>{acc.label}</div>
                  <div className="truncate text-[10px] font-normal text-slate-400">{acc.email}</div>
                </button>
              ))}
            </div>
          </div>
>>>>>>> 909a03b95b012763836c78342e9174df34760d4a
        </div>
      </div>
    </div>
  );
}
