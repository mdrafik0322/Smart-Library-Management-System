import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react';
import { ROLE_REDIRECTS } from '../utils/constants';

const schema = z.object({
  email:    z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function Login() {
  const { login } = useAuth();
  const navigate  = useNavigate();
  const [searchParams] = useSearchParams();
  const [showPass,  setShowPass]  = useState(false);
  const [authError, setAuthError] = useState('');
  const sessionExpired = searchParams.get('session') === 'expired';

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    setAuthError('');
    try {
      const user = await login(data.email, data.password);
      navigate(ROLE_REDIRECTS[user.role] || '/dashboard');
    } catch (err) {
      setAuthError(err.message || 'Invalid credentials. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-ink-950 flex">
      {/* Left branding panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 -left-20 w-96 h-96 rounded-full bg-gold-500/5 blur-3xl" />
          <div className="absolute bottom-1/4 right-0 w-80 h-80 rounded-full bg-sage-500/8 blur-3xl" />
        </div>
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gold-500 to-gold-600 flex items-center justify-center">
            <BookOpen size={20} className="text-ink-950" />
          </div>
          <span className="font-display font-bold text-xl text-parchment-50">LibraTrack</span>
        </div>
        <div className="relative">
          <p className="text-gold-400 text-sm font-medium tracking-widest uppercase mb-4">Smart Library Management</p>
          <h2 className="font-display text-5xl font-bold text-parchment-50 leading-tight">
            Every book,<br />
            <span className="gradient-text">every reader,</span><br />
            connected.
          </h2>
          <p className="text-muted-fg mt-6 text-lg leading-relaxed max-w-md">
            Manage your entire library ecosystem — from cataloguing to fine management — with precision and elegance.
          </p>
        </div>
        <div className="relative flex items-center gap-8 text-sm text-muted-fg">
          <span>📚 10K+ Books</span>
          <span>👥 2K+ Members</span>
          <span>✅ 99.9% Uptime</span>
        </div>
      </div>

      {/* Right form panel */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md animate-slide-up">
          <div className="lg:hidden flex items-center gap-2.5 mb-8">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gold-500 to-gold-600 flex items-center justify-center">
              <BookOpen size={15} className="text-ink-950" />
            </div>
            <span className="font-display font-bold text-lg text-parchment-50">LibraTrack</span>
          </div>

          <h1 className="font-display text-3xl font-bold text-parchment-50 mb-1">Welcome back</h1>
          <p className="text-muted-fg mb-8">Sign in to your library account</p>

          {sessionExpired && (
            <div className="flex items-center gap-2.5 bg-crimson-500/10 border border-crimson-500/20 text-crimson-400 rounded-lg px-4 py-3 mb-6 text-sm">
              <AlertCircle size={15} /> Your session expired. Please log in again.
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div>
              <label className="block text-sm font-medium text-parchment-100 mb-1.5">Email address</label>
              <input type="email" placeholder="you@university.edu" {...register('email')}
                className={`w-full px-4 py-3 rounded-lg bg-ink-800 border text-parchment-50
                  placeholder:text-ink-600 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500/40 transition-all
                  ${errors.email ? 'border-crimson-500/60' : 'border-ink-700 focus:border-gold-500/50'}`} />
              {errors.email && <p className="mt-1.5 text-xs text-crimson-400 flex items-center gap-1"><AlertCircle size={12}/>{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="text-sm font-medium text-parchment-100">Password</label>
              </div>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} placeholder="••••••••" {...register('password')}
                  className={`w-full px-4 py-3 pr-11 rounded-lg bg-ink-800 border text-parchment-50
                    placeholder:text-ink-600 text-sm focus:outline-none focus:ring-2 focus:ring-gold-500/40 transition-all
                    ${errors.password ? 'border-crimson-500/60' : 'border-ink-700 focus:border-gold-500/50'}`} />
                <button type="button" onClick={() => setShowPass(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-fg hover:text-parchment-50 transition-colors">
                  {showPass ? <EyeOff size={17}/> : <Eye size={17}/>}
                </button>
              </div>
              {errors.password && <p className="mt-1.5 text-xs text-crimson-400 flex items-center gap-1"><AlertCircle size={12}/>{errors.password.message}</p>}
            </div>

            {authError && (
              <div className="flex items-center gap-2.5 bg-crimson-500/10 border border-crimson-500/20 text-crimson-400 rounded-lg px-4 py-3 text-sm">
                <AlertCircle size={15}/> {authError}
              </div>
            )}

            <button type="submit" disabled={isSubmitting}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-lg font-medium text-sm
                bg-gradient-to-r from-gold-500 to-gold-600 text-ink-950
                hover:from-gold-400 hover:to-gold-500 active:scale-[0.98]
                transition-all duration-150 disabled:opacity-60 disabled:cursor-not-allowed">
              {isSubmitting
                ? <div className="w-4 h-4 border-2 border-ink-950 border-t-transparent rounded-full animate-spin"/>
                : <>Sign in <ArrowRight size={16}/></>
              }
            </button>
          </form>

          <p className="text-center text-sm text-muted-fg mt-8">
            Need access? <span className="text-gold-400 cursor-pointer hover:text-gold-300 transition-colors">Contact your librarian</span>
          </p>
        </div>
      </div>
    </div>
  );
}
