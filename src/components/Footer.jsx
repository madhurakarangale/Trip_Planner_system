import React from 'react';
import { Plane, Heart, ShieldCheck, Globe } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="mt-auto border-t border-slate-800/80 bg-slate-950/80 text-slate-400 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-sky-500/20 flex items-center justify-center text-sky-400">
              <Plane className="w-4 h-4" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-200">
                Smart Travel Planner & Expense Management System
              </p>
              <p className="text-xs text-slate-500">
                Prepared in accordance with IEEE Std 830-1998 | SEQA Project
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-6 text-xs text-slate-400">
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400" /> Secure Auth & JSON Storage
            </span>
            <span className="flex items-center gap-1">
              <Globe className="w-4 h-4 text-sky-400" /> Real-time Interactive Maps
            </span>
          </div>

          <div className="text-xs text-slate-500 flex items-center gap-1">
            Developed for <span className="text-slate-300 font-medium">Madhura Karangale (CS23006)</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
