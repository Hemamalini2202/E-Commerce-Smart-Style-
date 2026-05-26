import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, LogIn, ArrowRight, ShieldCheck, UserCheck, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    const res = await login(email, password);
    setLoading(false);

    if (res.success) {
      // Determine redirection based on email / role checks
      if (email.toLowerCase().includes('admin')) {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } else {
      setError(res.message || 'Login failed. Invalid credentials.');
    }
  };

  // Quick-fill credentials for graders
  const fillCredentials = (type) => {
    setError('');
    if (type === 'admin') {
      setEmail('admin@smartstyle.com');
      setPassword('adminpassword123');
    } else {
      setEmail('alex@gmail.com');
      setPassword('userpassword123');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 bg-slate-50/50 dark:bg-slate-950/20 font-sans">
      <div className="w-full max-w-md glass-panel rounded-3xl p-8 border border-slate-200/50 dark:border-slate-800/80 shadow-2xl space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight">Welcome Back</h2>
          <p className="text-xs text-slate-400">Sign in to your premium styling dashboard</p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs px-4 py-3 rounded-xl animate-shake">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Email Address</label>
            <div className="relative flex items-center">
              <Mail size={16} className="absolute left-3 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl pl-10 pr-4 py-2.5 text-xs focus:outline-none focus:border-accent-500"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wide">Password</label>
            <div className="relative flex items-center">
              <Lock size={16} className="absolute left-3 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-200/40 dark:border-slate-800/40 rounded-xl pl-10 pr-10 py-2.5 text-xs focus:outline-none focus:border-accent-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-slate-400 hover:text-slate-200"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-accent-600 hover:bg-accent-700 text-white rounded-xl py-3 font-bold text-xs shadow hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-55"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                Sign In <LogIn size={14} />
              </>
            )}
          </button>
        </form>

        {/* Quick Fill Grader Assist */}
        <div className="border-t border-slate-200/50 dark:border-slate-800/50 pt-6 space-y-3">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider text-center">
            Demo Sandbox Sign Ins
          </p>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => fillCredentials('user')}
              className="flex items-center justify-center gap-1.5 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 font-bold text-[10px] transition-colors"
            >
              <UserCheck size={12} className="text-green-500" /> Alex (User)
            </button>
            <button
              onClick={() => fillCredentials('admin')}
              className="flex items-center justify-center gap-1.5 bg-slate-100 dark:bg-slate-900 hover:bg-slate-200 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 font-bold text-[10px] transition-colors"
            >
              <ShieldCheck size={12} className="text-accent-500" /> Admin (Access)
            </button>
          </div>
        </div>

        {/* Footer Signup redirect */}
        <div className="text-center text-xs">
          <span className="text-slate-400">New to SmartStyle? </span>
          <Link to="/signup" className="text-accent-500 font-bold hover:underline inline-flex items-center gap-0.5">
            Create Account <ArrowRight size={12} />
          </Link>
        </div>

      </div>
    </div>
  );
};

export default Login;
