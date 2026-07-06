import { motion } from 'motion/react';
import { Award, Sparkles, Droplet } from 'lucide-react';

interface WaterWaveProps {
  currentAmount: number;
  dailyTarget: number;
}

export default function WaterWave({ currentAmount, dailyTarget }: WaterWaveProps) {
  const percentage = Math.min(100, Math.round((currentAmount / dailyTarget) * 100));
  const isGoalReached = currentAmount >= dailyTarget;
  const remaining = Math.max(0, dailyTarget - currentAmount);

  // Math for progress ring
  const strokeDasharray = 283;
  const strokeDashoffset = strokeDasharray - (strokeDasharray * percentage) / 100;

  const getEncouragement = () => {
    if (percentage === 0) return "Start your day with a fresh glass of water! ☀️";
    if (percentage < 25) return "Great start! Every sip counts. 💧";
    if (percentage < 50) return "Keep going, you're doing great! 🥤";
    if (percentage < 75) return "More than halfway there! Feel the energy. ⚡";
    if (percentage < 100) return "Almost at the finish line! Just a bit more. 🌟";
    return "Outstanding! You've achieved your hydration goal today! 🎉";
  };

  return (
    <div id="water-wave-container" className="bg-white rounded-[48px] p-10 shadow-xl shadow-sky-100 flex flex-col items-center justify-center relative border border-sky-50 w-full transition-all">
      <div className="text-center mb-8">
        <h2 className="text-4xl font-black mb-2 text-sky-900">Daily Goal</h2>
        <p className="text-sky-500 font-semibold uppercase tracking-widest text-[11px]">Stay hydrated, stay energized</p>
      </div>

      {/* SVG Progress Circle */}
      <div className="relative w-72 h-72 md:w-80 md:h-80">
        <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
          <circle 
            cx="50" 
            cy="50" 
            r="45" 
            stroke="#f0f9ff" 
            strokeWidth="8" 
            fill="transparent" 
          />
          <motion.circle 
            cx="50" 
            cy="50" 
            r="45" 
            stroke="#0ea5e9" 
            strokeWidth="8" 
            fill="transparent" 
            strokeLinecap="round"
            className="drop-shadow-md"
            initial={{ strokeDashoffset: strokeDasharray }}
            animate={{ strokeDashoffset }}
            transition={{ type: 'spring', stiffness: 60, damping: 15 }}
            style={{ strokeDasharray }}
          />
        </svg>

        {/* Dynamic fluid waves styled inside the circle */}
        <div className="absolute inset-4 rounded-full overflow-hidden bg-sky-50/20 flex flex-col items-center justify-center text-center">
          
          {/* Animated Wave Background Layer */}
          <motion.div
            id="water-fluid-level"
            className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-sky-300/40 to-sky-100/30"
            initial={{ height: 0 }}
            animate={{ height: `${percentage}%` }}
            transition={{ type: 'spring', stiffness: 50, damping: 15 }}
            style={{ width: '100%' }}
          />

          <div className="z-10 flex flex-col items-center p-4">
            <motion.span 
              key={currentAmount}
              initial={{ scale: 0.8, opacity: 0.5 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 12 }}
              className="text-5xl md:text-6xl font-black text-sky-900 drop-shadow-sm"
            >
              {currentAmount.toLocaleString()}
            </motion.span>
            <span className="text-lg font-bold text-sky-400 mt-1">
              / {dailyTarget.toLocaleString()} ml
            </span>

            {isGoalReached && (
              <motion.span 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-3 inline-flex items-center gap-1 text-[11px] font-bold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full border border-amber-200"
              >
                <Award className="w-3.5 h-3.5" /> Goal Achieved!
              </motion.span>
            )}
          </div>
        </div>
      </div>

      {/* Two sub-boxes at bottom */}
      <div className="mt-8 flex gap-4 w-full justify-center">
        <div className="bg-sky-50 px-5 py-3 rounded-3xl text-center min-w-[110px] border border-sky-100/50 flex-1">
          <div className="text-[10px] font-bold text-sky-400 uppercase tracking-wider mb-1">Remaining</div>
          <div className="text-lg font-black text-sky-900">{remaining.toLocaleString()} ml</div>
        </div>
        <div className="bg-sky-50 px-5 py-3 rounded-3xl text-center min-w-[110px] border border-sky-100/50 flex-1">
          <div className="text-[10px] font-bold text-sky-400 uppercase tracking-wider mb-1">Completion</div>
          <div className="text-lg font-black text-sky-900">{percentage}%</div>
        </div>
      </div>

      <p id="water-encouragement-message" className="text-center text-sky-600/80 text-xs font-semibold mt-6 max-w-[280px] leading-relaxed">
        {getEncouragement()}
      </p>
    </div>
  );
}
