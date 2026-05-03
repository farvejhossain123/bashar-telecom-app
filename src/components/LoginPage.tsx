import React, { useState } from 'react';
import { Phone, Lock, ArrowRight, UserPlus } from 'lucide-react';
import { motion } from 'motion/react';
import Logo from './Logo';

interface LoginPageProps {
  onLogin: (phone: string, role: 'user' | 'admin') => void;
  onGoToRegister: () => void;
}

export default function LoginPage({ onLogin, onGoToRegister }: LoginPageProps) {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'user' | 'admin'>('user');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone && password) {
      onLogin(phone, role);
    }
  };

  return (
    <div className="flex flex-col justify-center min-h-screen p-6 max-w-md mx-auto">
      <div className="mb-10 text-center">
        <motion.div
           initial={{ scale: 0.8 }}
           animate={{ scale: 1 }}
           className="inline-flex items-center justify-center mb-4"
        >
          <Logo size={80} className="shadow-lg shadow-green-100 rounded-2xl" />
        </motion.div>
        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Bashar Telecom</h1>
        <p className="text-slate-500 mt-2">Connect globally, manage locally.</p>
      </div>

      <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-8">
        <button
          onClick={() => setRole('user')}
          className={`flex-1 py-3 rounded-xl font-bold transition-all ${role === 'user' ? 'bg-white text-green-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          User Login
        </button>
        <button
          onClick={() => setRole('admin')}
          className={`flex-1 py-3 rounded-xl font-bold transition-all ${role === 'admin' ? 'bg-white text-green-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Admin Login
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 ml-1">Mobile Number</label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <Phone className="w-5 h-5 text-slate-400 group-focus-within:text-green-600 transition-colors" />
            </div>
            <input
              type="tel"
              id="phone-input"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="block w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all outline-none"
              placeholder="017XXXXXXXX"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 ml-1">Password</label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <Lock className="w-5 h-5 text-slate-400 group-focus-within:text-green-600 transition-colors" />
            </div>
            <input
              type="password"
              id="password-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="block w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all outline-none"
              placeholder="••••••••"
              required
            />
          </div>
        </div>

        <button
          id="login-button"
          type="submit"
          className="w-full flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-green-100 transition-all active:scale-[0.98]"
        >
          <span>Login</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </form>

      <div className="mt-8 text-center">
        <button
          id="register-link"
          onClick={onGoToRegister}
          className="inline-flex items-center gap-2 text-green-700 font-medium hover:underline px-4 py-2 rounded-xl hover:bg-green-50 transition-colors"
        >
          <UserPlus className="w-5 h-5" />
          <span>Create an Account</span>
        </button>
      </div>

      <div className="mt-auto pt-10 text-center">
        <p className="text-slate-400 text-xs tracking-widest uppercase font-semibold">© 2026 Bashar Telecom Group</p>
      </div>
    </div>
  );
}
