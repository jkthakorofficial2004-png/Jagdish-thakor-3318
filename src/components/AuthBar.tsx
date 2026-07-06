import React, { useState, useEffect } from 'react';
import { User, LogIn, LogOut, Cloud, CloudOff, Target, Settings, Check, RefreshCw } from 'lucide-react';
import { GoogleAuthProvider, signInWithPopup, signOut, User as FirebaseUser } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { motion, AnimatePresence } from 'motion/react';

interface AuthBarProps {
  user: FirebaseUser | null;
  dailyTarget: number;
  onUpdateTarget: (newTarget: number) => void;
  isSyncing: boolean;
  onAuthTriggered: () => void;
}

export default function AuthBar({ user, dailyTarget, onUpdateTarget, isSyncing, onAuthTriggered }: AuthBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [targetInput, setTargetInput] = useState<string>(dailyTarget.toString());
  const [isEditing, setIsEditing] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    setTargetInput(dailyTarget.toString());
  }, [dailyTarget]);

  const handleSignIn = async () => {
    try {
      onAuthTriggered();
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      console.error('Sign in error', err);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Sign out error', err);
    }
  };

  const handleSaveTarget = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(targetInput, 10);
    if (!isNaN(val) && val >= 500 && val <= 10000) {
      onUpdateTarget(val);
      setIsEditing(false);
      setErrorMessage('');
    } else {
      setErrorMessage('Goal must be between 500ml and 10,000ml');
    }
  };

  return (
    <div id="auth-bar-header" className="w-full flex flex-col md:flex-row items-center justify-between gap-4 p-4 bg-white/70 backdrop-blur-md rounded-[32px] border border-sky-100/50 shadow-sm mb-6">
      
      {/* Brand & Profile Section */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 bg-sky-500 rounded-2xl flex items-center justify-center shadow-md shadow-sky-200">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/>
          </svg>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xl font-black tracking-tight text-sky-900">AquaPulse</span>
            {user ? (
              <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider bg-sky-50 text-sky-600 border border-sky-100 px-1.5 py-0.5 rounded-md">
                {isSyncing ? (
                  <RefreshCw className="w-2.5 h-2.5 animate-spin" />
                ) : (
                  <Cloud className="w-2.5 h-2.5" />
                )}
                Synced
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider bg-slate-100 text-slate-500 border border-slate-200 px-1.5 py-0.5 rounded-md">
                <CloudOff className="w-2.5 h-2.5" /> Local
              </span>
            )}
          </div>
          <p className="text-xs text-sky-500 font-semibold">
            {user ? `Welcome back, ${user.displayName || 'User'}` : 'Sign in to sync your logs'}
          </p>
        </div>
      </div>

      {/* Target Setting & SignIn Controls */}
      <div className="flex items-center gap-3 w-full md:w-auto justify-end">
        {/* Daily Goal Target Badge/Button */}
        <div className="relative">
          {isEditing ? (
            <form onSubmit={handleSaveTarget} className="flex items-center gap-1.5 bg-sky-50 p-1.5 rounded-2xl border border-sky-100 shadow-inner">
              <input
                type="number"
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                className="w-16 bg-transparent text-center text-sm font-black text-sky-900 outline-none focus:ring-0"
                min="500"
                max="10000"
                autoFocus
              />
              <span className="text-xs font-bold text-sky-400 pr-1">ml</span>
              <button
                type="submit"
                className="p-1 bg-sky-500 hover:bg-sky-600 text-white rounded-xl transition-colors cursor-pointer"
                title="Save target"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            </form>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              id="btn-edit-target-goal"
              className="px-4 py-2 bg-sky-50 hover:bg-sky-100 text-sky-800 rounded-2xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer border border-sky-100/50"
            >
              <Target className="w-3.5 h-3.5 text-sky-500" />
              Goal: {dailyTarget} ml
              <Settings className="w-3 h-3 text-sky-400 ml-0.5" />
            </button>
          )}

          {errorMessage && (
            <div className="absolute top-full right-0 mt-1.5 bg-red-50 text-red-600 border border-red-100 text-[10px] px-2.5 py-1 rounded-lg z-20 whitespace-nowrap shadow-sm font-semibold">
              {errorMessage}
            </div>
          )}
        </div>

        {/* User profile image / fallback */}
        {user && (
          <div className="w-8 h-8 rounded-full bg-sky-200 border-2 border-white overflow-hidden shadow-xs shrink-0">
            {user.photoURL ? (
              <img src={user.photoURL} alt="Profile" referrerPolicy="no-referrer" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-sky-400 flex items-center justify-center text-white font-bold text-xs">
                {user.displayName?.substring(0, 2).toUpperCase() || 'U'}
              </div>
            )}
          </div>
        )}

        {/* Authentication Action Trigger */}
        {user ? (
          <button
            onClick={handleSignOut}
            id="btn-sign-out"
            className="px-3.5 py-2 hover:bg-red-50 text-sky-600 hover:text-red-600 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border border-transparent bg-sky-50/50 hover:border-red-100"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        ) : (
          <button
            onClick={handleSignIn}
            id="btn-sign-in"
            className="px-4 py-2 bg-sky-500 hover:bg-sky-600 text-white rounded-2xl text-xs font-black flex items-center gap-1.5 shadow-md shadow-sky-500/10 transition-all cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" /> Sign In
          </button>
        )}
      </div>
    </div>
  );
}
