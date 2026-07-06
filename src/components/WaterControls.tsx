import React, { useState } from 'react';
import { GlassWater, Droplet, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface WaterControlsProps {
  onAddWater: (amount: number, type: string, note?: string) => void;
}

const PRESETS = [
  { amount: 150, label: 'Cup', desc: '150 ml', icon: Droplet },
  { amount: 250, label: 'Glass', desc: '250 ml', icon: GlassWater },
  { amount: 500, label: 'Bottle', desc: '500 ml', icon: GlassWater },
  { amount: 750, label: 'Large Bottle', desc: '750 ml', icon: GlassWater },
];

export default function WaterControls({ onAddWater }: WaterControlsProps) {
  const [customAmount, setCustomAmount] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [isError, setIsError] = useState<boolean>(false);
  const [showCustomForm, setShowCustomForm] = useState<boolean>(false);

  const handleAddPreset = (amount: number, label: string) => {
    onAddWater(amount, label, note.trim() || undefined);
    setNote('');
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(customAmount, 10);
    if (!isNaN(parsed) && parsed > 0 && parsed <= 5000) {
      onAddWater(parsed, 'custom', note.trim() || undefined);
      setCustomAmount('');
      setNote('');
      setIsError(false);
      setShowCustomForm(false);
    } else {
      setIsError(true);
    }
  };

  return (
    <div id="water-controls" className="bg-sky-500 rounded-[40px] p-8 text-white shadow-lg shadow-sky-200 flex flex-col gap-6 w-full">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-black">Add Water</h3>
          <p className="text-[11px] text-sky-100/80 font-semibold uppercase tracking-wider mt-0.5">Hydrate with a single tap</p>
        </div>
      </div>

      {/* Optional Log Note */}
      <div className="flex flex-col gap-1.5 bg-white/10 p-4 rounded-3xl border border-white/5 shadow-inner">
        <label htmlFor="water-note-input" className="text-xs font-black text-sky-100 uppercase tracking-wider flex items-center gap-1.5">
          <span>📝</span> Log Note (Optional)
        </label>
        <input
          type="text"
          id="water-note-input"
          placeholder="How are you feeling? (e.g. post-run, headache, tired)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={150}
          className="w-full px-4 py-2.5 bg-white/10 hover:bg-white/15 border border-white/10 rounded-2xl text-white placeholder-sky-200/50 text-sm focus:outline-none focus:ring-2 focus:ring-white/20 focus:border-white transition-all font-medium"
        />
      </div>

      {/* Preset Grid */}
      <div className="grid grid-cols-2 gap-4">
        {PRESETS.map((preset) => {
          const Icon = preset.icon;
          return (
            <motion.button
              key={preset.amount}
              id={`preset-${preset.amount}`}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleAddPreset(preset.amount, preset.label.toLowerCase())}
              className="bg-white/15 hover:bg-white/25 backdrop-blur-md rounded-3xl py-4 flex flex-col items-center justify-center border border-white/10 text-center transition-all cursor-pointer relative overflow-hidden"
            >
              <Icon className="w-5 h-5 mb-1.5 text-sky-200" />
              <span className="font-bold text-base text-white">{preset.desc}</span>
              <span className="text-[10px] uppercase opacity-75 font-semibold tracking-wider">{preset.label}</span>
            </motion.button>
          );
        })}

        {/* Custom Amount Toggle Button */}
        <button
          onClick={() => setShowCustomForm(!showCustomForm)}
          className={`col-span-2 rounded-3xl py-4 font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
            showCustomForm ? 'bg-sky-600 text-white border border-white/20' : 'bg-white text-sky-500 hover:bg-sky-50 shadow-md shadow-sky-600/10'
          }`}
        >
          <span>{showCustomForm ? '✕' : '+'}</span>
          <span>{showCustomForm ? 'Cancel Custom' : 'Custom Amount'}</span>
        </button>
      </div>

      {/* Expandable Custom Form */}
      <AnimatePresence>
        {showCustomForm && (
          <motion.form 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            onSubmit={handleCustomSubmit} 
            className="flex flex-col gap-2.5 overflow-hidden pt-2 border-t border-white/10"
          >
            <label htmlFor="custom-water-input" className="text-xs font-bold text-sky-100 uppercase tracking-wider">
              Enter custom hydration amount:
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <input
                  type="number"
                  id="custom-water-input"
                  placeholder="e.g. 350"
                  value={customAmount}
                  onChange={(e) => {
                    setCustomAmount(e.target.value);
                    if (isError) setIsError(false);
                  }}
                  min="1"
                  max="5000"
                  className={`w-full px-4 py-3 bg-white/15 hover:bg-white/20 border rounded-2xl text-white placeholder-sky-200/60 text-sm focus:outline-none focus:ring-2 focus:ring-white/25 focus:border-white transition-all ${
                    isError ? 'border-red-300 ring-2 ring-red-500/20' : 'border-white/10'
                  }`}
                  autoFocus
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-sky-100 pointer-events-none">
                  ml
                </span>
              </div>
              <button
                type="submit"
                id="btn-add-custom-water"
                className="px-6 py-3 bg-white hover:bg-sky-50 text-sky-600 rounded-2xl text-sm font-black flex items-center gap-1.5 shadow-md transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4 text-sky-500" /> Log
              </button>
            </div>
            {isError && (
              <p id="custom-water-error" className="text-[11px] text-red-200 font-bold">
                Please enter a valid amount between 1 and 5,000 ml.
              </p>
            )}
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
