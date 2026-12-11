import { useState, type FormEvent } from 'react';
import { Eye, EyeOff, BookMarked, ArrowRight } from 'lucide-react';
import { api } from '../api/client';
import type { Member } from '../types/bookverse';

interface LoginScreenProps {
  onAuthenticated: (member: Member) => void;
}

export function LoginScreen({ onAuthenticated }: LoginScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('admin@bookverse.club');
  const [password, setPassword] = useState('BookVerse2026!');
  const [showPassword, setShowPassword] = useState(false);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await api.login(email, password);
        onAuthenticated(res.member);
      } else {
        const res = await api.register({ fullName, email, phone, password });
        onAuthenticated(res.member);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  async function fillDemoAccount(demoEmail: string) {
    setMode('login');
    setEmail(demoEmail);
    setPassword('BookVerse2026!');
    setError('');
    setLoading(true);
    try {
      const res = await api.login(demoEmail, 'BookVerse2026!');
      onAuthenticated(res.member);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0D1117] text-[#F5F0E8] flex items-center justify-center p-6">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-[#151C26] border border-white/[0.08] rounded-xl overflow-hidden">
        {/* Left Editorial Column */}
        <div className="lg:col-span-6 p-10 lg:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#151C26]">
          <div>
            <div className="flex items-center gap-3 text-[#E7A65B]">
              <BookMarked className="w-5 h-5" />
              <span className="text-xs font-medium tracking-wider text-[#A6AFB9]">
                Literary Community Platform
              </span>
            </div>
            <h1 className="mt-6 font-serif text-4xl lg:text-5xl font-semibold tracking-tight text-[#F5F0E8]">
              BookVerse
            </h1>
            <p className="mt-3 text-lg font-serif italic text-[#E7A65B]">
              Discover Books. Share Ideas. Build Communities.
            </p>
            <p className="mt-6 text-sm leading-relaxed text-[#A6AFB9] max-w-md">
              An intimate reading salon built for thoughtful book clubs—curate your collective shelf,
              host scheduled discussions, trace conversation threads, and celebrate every chapter finished together.
            </p>
          </div>

          <div className="mt-10 pt-6 border-t border-white/[0.08]">
            <p className="text-xs font-medium text-[#A6AFB9] mb-3">
              Quick Sign-In Accounts
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => fillDemoAccount('admin@bookverse.club')}
                className="px-3.5 py-2 text-xs font-medium rounded-lg bg-[#1B2532] border border-white/[0.08] text-[#F5F0E8] hover:border-[#E7A65B] transition-colors whitespace-nowrap"
              >
                Admin · Elena Rostova
              </button>
              <button
                type="button"
                onClick={() => fillDemoAccount('julian@bookverse.club')}
                className="px-3.5 py-2 text-xs font-medium rounded-lg bg-[#1B2532] border border-white/[0.08] text-[#F5F0E8] hover:border-[#91B7A4] transition-colors whitespace-nowrap"
              >
                Member · Julian Vance
              </button>
            </div>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="lg:col-span-6 p-10 lg:p-12 bg-[#1B2532]/60 flex flex-col justify-center">
          <div className="flex items-center gap-1 p-1 bg-[#0D1117] rounded-lg w-fit mb-8 border border-white/[0.06]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                mode === 'login' ? 'bg-[#1B2532] text-[#F5F0E8]' : 'text-[#A6AFB9] hover:text-[#F5F0E8]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
                setPassword('');
              }}
              className={`px-4 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                mode === 'register' ? 'bg-[#1B2532] text-[#F5F0E8]' : 'text-[#A6AFB9] hover:text-[#F5F0E8]'
              }`}
            >
              Register Member
            </button>
          </div>

          <h2 className="font-serif text-2xl font-semibold text-[#F5F0E8]">
            {mode === 'login' ? 'Enter the Reading Salon' : 'Create Your Membership'}
          </h2>
          <p className="mt-1.5 text-sm text-[#A6AFB9]">
            {mode === 'login'
              ? 'Sign in with your BookVerse email and password.'
              : 'Join an active circle of readers and literary discussions.'}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-[#A6AFB9] mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aria Montgomery"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] placeholder:text-[#A6AFB9]/50 focus:outline-none focus:border-[#E7A65B]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#A6AFB9] mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@bookverse.club"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] placeholder:text-[#A6AFB9]/50 focus:outline-none focus:border-[#E7A65B]"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-[#A6AFB9] mb-1.5">Phone Number (optional)</label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+1-415-555-0199"
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] placeholder:text-[#A6AFB9]/50 focus:outline-none focus:border-[#E7A65B]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#A6AFB9] mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full pl-3.5 pr-11 py-2.5 text-sm rounded-lg bg-[#0D1117] border border-white/[0.12] text-[#F5F0E8] placeholder:text-[#A6AFB9]/50 focus:outline-none focus:border-[#E7A65B]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#A6AFB9] hover:text-[#F5F0E8] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="px-3.5 py-2.5 text-xs rounded-lg bg-red-950/50 border border-red-500/30 text-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#E7A65B] text-[#0D1117] hover:bg-[#eeb46e] transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <span>{loading ? 'Authenticating...' : mode === 'login' ? 'Enter BookVerse' : 'Create Account'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
