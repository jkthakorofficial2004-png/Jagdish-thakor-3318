import { WaterLog } from '../types';
import { Trash2, History, GlassWater } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface WaterHistoryProps {
  logs: WaterLog[];
  onDeleteLog: (id: string) => void;
  dailyGoal: number;
}

export default function WaterHistory({ logs, onDeleteLog, dailyGoal }: WaterHistoryProps) {
  const todayTotal = logs.reduce((sum, log) => sum + log.amount, 0);
  const remaining = Math.max(0, dailyGoal - todayTotal);

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  const getEmojiForType = (type: string) => {
    switch (type.toLowerCase()) {
      case 'cup': return '💧';
      case 'glass': return '🥤';
      case 'bottle': return '🍼';
      case 'large bottle': return '🚰';
      default: return '⚡';
    }
  };

  return (
    <div id="water-history-panel" className="bg-white rounded-[40px] p-8 shadow-md border border-sky-50 flex flex-col gap-6 w-full">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-black text-sky-900 flex items-center gap-2">
          <History className="w-5 h-5 text-sky-500" /> Today's Activity
        </h3>
        <span className="text-xs bg-sky-50 text-sky-600 px-3 py-1 rounded-full font-bold">
          {logs.length} {logs.length === 1 ? 'entry' : 'entries'}
        </span>
      </div>

      {/* History Items List */}
      <div className="max-h-[300px] overflow-y-auto pr-1 space-y-3 custom-scrollbar">
        <AnimatePresence initial={false}>
          {logs.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-10 text-sky-400 text-sm font-medium flex flex-col items-center gap-3 bg-sky-50/20 rounded-2xl border border-dashed border-sky-100"
            >
              <GlassWater className="w-10 h-10 text-sky-200 stroke-[1.5] animate-pulse" />
              No activity recorded today yet
            </motion.div>
          ) : (
            logs.map((log) => (
              <motion.div
                key={log.id}
                id={`log-item-${log.id}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className="flex items-center justify-between p-4 bg-sky-50/50 rounded-2xl border border-transparent hover:border-sky-100 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-lg shadow-xs">
                    {getEmojiForType(log.type)}
                  </div>
                  <div>
                    <p className="font-bold text-sky-900 capitalize">
                      {log.type === 'custom' ? 'Hydration log' : `${log.type} log`}
                    </p>
                    <div className="flex flex-col gap-0.5">
                      <p className="text-xs text-sky-400 font-semibold">{formatTime(log.timestamp)}</p>
                      {log.note && (
                        <p className="text-xs text-sky-600 bg-sky-100/40 px-2.5 py-1 rounded-xl border border-sky-100/20 inline-block mt-1 font-medium italic break-words max-w-[200px]">
                          💬 "{log.note}"
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-black text-sky-600 text-base">+{log.amount}ml</span>
                  <button
                    onClick={() => onDeleteLog(log.id)}
                    id={`btn-delete-log-${log.id}`}
                    className="p-1.5 text-sky-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all cursor-pointer opacity-0 group-hover:opacity-100"
                    title="Delete log"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
