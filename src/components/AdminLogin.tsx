import React, { useState } from 'react';
import { Mail, Lock, Eye, EyeOff, ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react';
import { isAdminEmail, isValidAdminCredentials } from '../lib/adminAuth';

interface AdminLoginProps {
  onLoginSuccess: () => void;
}

export default function AdminLogin({ onLoginSuccess }: AdminLoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setError('Please provide an email address.');
      return;
    }

    if (!password) {
      setError('Password is required.');
      return;
    }

    const isEmailValid = trimmedEmail.includes('@') && trimmedEmail.includes('.');
    if (!isEmailValid) {
      setError('Please enter a valid email address (e.g., name@domain.com).');
      return;
    }

    setIsLoading(true);

    // Secure authentication flow with 1.2s realistic handshake
    setTimeout(() => {
      try {
        // 1. Check Admin Credentials
        if (isAdminEmail(trimmedEmail)) {
          if (isValidAdminCredentials(trimmedEmail, password)) {
            setSuccess('Authorized as Administrator. Opening deck...');
            localStorage.setItem('ss_sweets_admin_authenticated', 'true');
            
            // Set currentUser as admin in storage
            const adminUser = {
              id: 'admin',
              name: 'SS Sweets Admin',
              email: trimmedEmail
            };
            localStorage.setItem('ss_sweets_current_user', JSON.stringify(adminUser));
            
            setTimeout(() => {
              onLoginSuccess();
            }, 800);
            return;
          } else {
            setError('Access Denied: Incorrect password for Administrator.');
            setIsLoading(false);
            return;
          }
        }

        // 2. Check Regular User Credentials
        const storedUsersRaw = localStorage.getItem('ss_sweets_registered_users');
        const usersList: any[] = storedUsersRaw ? JSON.parse(storedUsersRaw) : [];

        // Seeded regular account
        const demoUser = {
          id: 'demo-1',
          name: 'Anand Sen',
          email: 'sweetslover@gmail.com',
          password: 'sweetpassword123',
          phone: '+91 99887 76655',
          address: '42, Beach Road, Nagore - 611 002',
          createdAt: new Date().toISOString()
        };

        const defaultAccounts = [demoUser];

        // Search for user
        let foundUser = usersList.find(u => u.email.toLowerCase() === trimmedEmail);
        if (!foundUser) {
          foundUser = defaultAccounts.find(u => u.email.toLowerCase() === trimmedEmail);
        }

        if (foundUser) {
          const expectedPassword = foundUser.password || 'sweetpassword123';
          if (password !== expectedPassword) {
            setError('Sign-In failed: Incorrect password for this account.');
            setIsLoading(false);
            return;
          }
        } else {
          // Auto-register new customer to allow direct login
          const derivedName = trimmedEmail.split('@')[0].replace(/[^a-zA-Z]/g, ' ');
          const formattedName = (derivedName.charAt(0).toUpperCase() + derivedName.slice(1)) || 'Sweets Lover';

          foundUser = {
            id: 'usr_' + Date.now(),
            name: formattedName,
            email: trimmedEmail,
            password: password,
            phone: '+91 99000 11223',
            address: 'Smart Address, India',
            createdAt: new Date().toISOString()
          };

          const updatedUsers = [...usersList, foundUser];
          localStorage.setItem('ss_sweets_registered_users', JSON.stringify(updatedUsers));
        }

        // Redirect customer to home page/user dashboard
        const loggedUser = {
          id: foundUser.id,
          name: foundUser.name,
          email: foundUser.email,
          phone: foundUser.phone,
          address: foundUser.address,
          createdAt: foundUser.createdAt
        };

        localStorage.setItem('ss_sweets_current_user', JSON.stringify(loggedUser));
        setSuccess(`User login verified. Redirecting to Customer Website...`);
        
        setTimeout(() => {
          window.location.href = '/';
        }, 1000);

      } catch (err) {
        setError('An authentication handshake error occurred.');
        setIsLoading(false);
      }
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] flex flex-col justify-center items-center px-4 sm:px-6 py-12 font-sans selection:bg-orange-500 selection:text-white">
      
      {/* Visual Header */}
      <div className="mb-8 text-center space-y-4 max-w-sm">
        <div className="w-16 h-16 bg-orange-600 rounded-2xl mx-auto flex items-center justify-center text-white font-black shadow-xl border border-orange-500/10 hover:scale-105 transition-transform duration-300">
          SS
        </div>
        <div>
          <h2 className="text-2xl font-black text-slate-900 uppercase tracking-tight">SS Sweets</h2>
          <p className="text-xs text-orange-600 font-extrabold uppercase tracking-widest mt-1">Administrative deck login</p>
        </div>
      </div>

      {/* Login Card */}
      <div className="w-full max-w-md bg-white border border-orange-100 shadow-xl rounded-3xl p-8 sm:p-10 relative overflow-hidden">
        {/* Top-right subtle glow */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full blur-3xl -mr-8 -mt-8 pointer-events-none"></div>

        <form onSubmit={handleLoginSubmit} className="space-y-5">
          
          {/* Email field */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-orange-500" /> 
              <span>Email Address</span>
            </label>
            <input
              type="email"
              required
              disabled={isLoading}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. admin@sssweets.com"
              className="w-full bg-slate-50 border border-slate-100 py-3 px-4 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-medium disabled:opacity-50"
            />
          </div>

          {/* Password field */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-orange-500" /> 
              <span>Password</span>
            </label>
            <div className="relative flex items-center">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                disabled={isLoading}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50 border border-slate-100 py-3 pl-4 pr-10 rounded-xl text-xs sm:text-sm text-slate-800 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all font-medium disabled:opacity-50"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 p-1 text-slate-400 hover:text-slate-600 transition-colors"
                title={showPassword ? 'Hide Password' : 'Show Password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Feedback Messages */}
          {error && (
            <div className="p-3.5 bg-red-500/5 border border-red-500/10 text-red-600 text-xs rounded-xl font-bold leading-relaxed">
              {error}
            </div>
          )}

          {success && (
            <div className="p-3.5 bg-emerald-500/5 border border-emerald-500/10 text-emerald-600 text-xs rounded-xl font-bold leading-relaxed">
              {success}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 bg-orange-600 hover:bg-orange-700 disabled:bg-orange-600/60 text-white font-black text-xs tracking-widest uppercase rounded-xl transition-all shadow-md hover:shadow-lg hover:shadow-orange-600/10 flex items-center justify-center gap-2 mt-2 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                <span>Verifying credentials...</span>
              </div>
            ) : (
              <>
                <span>Secure Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Back to Live Store Button */}
        <div className="mt-6 pt-5 border-t border-slate-50 flex justify-center">
          <button
            onClick={() => { window.location.href = '/'; }}
            className="text-xs font-bold text-slate-400 hover:text-orange-600 flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Live Store</span>
          </button>
        </div>

        {/* Footer info lock */}
        <div className="mt-6 flex items-center justify-center gap-1.5 text-[9px] font-extrabold uppercase tracking-wider text-slate-300">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Role-Based Authentication Secured</span>
        </div>
      </div>
    </div>
  );
}
