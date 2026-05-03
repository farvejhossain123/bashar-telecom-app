import React, { useState } from 'react';
import { User, Phone, Lock, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

interface RegisterPageProps {
  onGoToLogin: () => void;
  onRegister: (data: { name: string; phone: string; password: string }) => void;
}

export default function RegisterPage({ onGoToLogin, onRegister }: RegisterPageProps) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    password: '',
    confirmPassword: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    onRegister({
      name: formData.name,
      phone: formData.phone,
      password: formData.password
    });
  };

  return (
    <div className="flex flex-col justify-center min-h-screen p-6 max-w-md mx-auto">
      <button
        onClick={onGoToLogin}
        className="mb-8 inline-flex items-center gap-2 text-slate-500 hover:text-slate-900 transition-colors w-fit"
      >
        <ArrowLeft className="w-5 h-5" />
        <span>Back to Login</span>
      </button>

      <div className="mb-8 overflow-hidden">
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Create Account</h2>
        <p className="text-slate-500 mt-1">Join the Bashar Telecom family today.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 ml-1">Full Name</label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <User className="w-5 h-5 text-slate-400 group-focus-within:text-green-600 transition-colors" />
            </div>
            <input
              type="text"
              id="name-input"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="block w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all outline-none"
              placeholder="Bashar Al-Amin"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 ml-1">Mobile Number</label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <Phone className="w-5 h-5 text-slate-400 group-focus-within:text-green-600 transition-colors" />
            </div>
            <input
              type="tel"
              id="phone-reg-input"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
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
              id="pass-reg-input"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="block w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all outline-none"
              placeholder="Create strong password"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 ml-1">Confirm Password</label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
              <Lock className="w-5 h-5 text-slate-400 group-focus-within:text-green-600 transition-colors" />
            </div>
            <input
              type="password"
              id="confirm-reg-input"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              className="block w-full pl-12 pr-4 py-4 bg-white border border-slate-200 rounded-2xl focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all outline-none"
              placeholder="Confirm your password"
              required
            />
          </div>
        </div>

        <button
          id="register-button"
          type="submit"
          className="w-full flex items-center justify-center gap-2 bg-slate-900 border border-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-2xl shadow-lg shadow-slate-100 transition-all active:scale-[0.98] mt-4"
        >
          <span>Complete Registration</span>
          <CheckCircle2 className="w-5 h-5" />
        </button>
      </form>

      <div className="mt-8 text-center">
        <p className="text-slate-500 text-sm">
          By registering, you agree to our <span className="text-green-600 underline cursor-pointer">Terms of Service</span>.
        </p>
      </div>
    </div>
  );
}
