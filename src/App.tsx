import { useState, useEffect } from 'react';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  onSnapshot, 
  serverTimestamp, 
  query, 
  orderBy 
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from './lib/firebase';
import { WaterLog, WaterGoal } from './types';
import AuthBar from './components/AuthBar';
import WaterWave from './components/WaterWave';
import WaterControls from './components/WaterControls';
import WaterHistory from './components/WaterHistory';
import WaterAnalytics from './components/WaterAnalytics';
import { CalendarRange, Trophy, Flame, ChevronRight, Activity, Info, CloudLightning } from 'lucide-react';
import { motion } from 'motion/react';

const DEFAULT_TARGET = 2000; // in ml

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [dailyTarget, setDailyTarget] = useState<number>(DEFAULT_TARGET);
  const [logs, setLogs] = useState<WaterLog[]>([]);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  // Parse custom timestamps cleanly across local state and firestore
  const parseTimestamp = (timestampField: any): string => {
    if (!timestampField) return new Date().toISOString();
    if (typeof timestampField === 'string') return timestampField;
    if (timestampField.toDate && typeof timestampField.toDate === 'function') {
      return timestampField.toDate().toISOString();
    }
    if (timestampField.seconds) {
      return new Date(timestampField.seconds * 1000).toISOString();
    }
    return new Date().toISOString();
  };

  // Auth & Storage Coordination Effect
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setIsSyncing(true);

      if (currentUser) {
        // --- Authenticated Mode ---
        const userId = currentUser.uid;

        // 1. Subscribe to Target Goal Document
        const goalDocRef = doc(db, 'users', userId, 'goals', 'daily');
        const unsubGoal = onSnapshot(goalDocRef, (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.data();
            setDailyTarget(data.dailyTarget || DEFAULT_TARGET);
          } else {
            // Document doesn't exist, bootstrap it
            setDoc(goalDocRef, {
              userId,
              dailyTarget: DEFAULT_TARGET,
              updatedAt: serverTimestamp()
            }).catch((err) => {
              handleFirestoreError(err, OperationType.WRITE, `users/${userId}/goals/daily`);
            });
            setDailyTarget(DEFAULT_TARGET);
          }
        }, (err) => {
          handleFirestoreError(err, OperationType.GET, `users/${userId}/goals/daily`);
        });

        // 2. Subscribe to logs list
        const logsColRef = collection(db, 'users', userId, 'logs');
        const logsQuery = query(logsColRef, orderBy('timestamp', 'desc'));
        const unsubLogs = onSnapshot(logsQuery, (snapshot) => {
          const fetchedLogs: WaterLog[] = [];
          snapshot.forEach((docSnap) => {
            const data = docSnap.data();
            fetchedLogs.push({
              id: docSnap.id,
              userId: data.userId || userId,
              amount: Number(data.amount || 0),
              timestamp: parseTimestamp(data.timestamp),
              type: data.type || 'cup',
              note: data.note || undefined
            });
          });
          setLogs(fetchedLogs);
          setIsSyncing(false);
          setLoading(false);
        }, (err) => {
          handleFirestoreError(err, OperationType.LIST, `users/${userId}/logs`);
          setIsSyncing(false);
          setLoading(false);
        });

        return () => {
          unsubGoal();
          unsubLogs();
        };
      } else {
        // --- Guest Mode (Local Storage Fallback) ---
        try {
          const storedTarget = localStorage.getItem('water_target_goal');
          const storedLogs = localStorage.getItem('water_logs');

          if (storedTarget) {
            setDailyTarget(parseInt(storedTarget, 10));
          } else {
            setDailyTarget(DEFAULT_TARGET);
          }

          if (storedLogs) {
            setLogs(JSON.parse(storedLogs));
          } else {
            setLogs([]);
          }
        } catch (e) {
          console.error('Error loading local state', e);
        }
        setIsSyncing(false);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  // Action: Log Water Intake
  const handleAddWater = async (amount: number, type: string, note?: string) => {
    const timestampStr = new Date().toISOString();
    const tempId = Math.random().toString(36).substring(2, 11);

    if (user) {
      // Cloud Log
      setIsSyncing(true);
      const logDocRef = doc(collection(db, 'users', user.uid, 'logs'));
      try {
        const payload: any = {
          userId: user.uid,
          amount: amount,
          timestamp: serverTimestamp(),
          type: type
        };
        if (note) {
          payload.note = note;
        }
        await setDoc(logDocRef, payload);
      } catch (err) {
        setIsSyncing(false);
        handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/logs/${logDocRef.id}`);
      }
    } else {
      // Local Log
      const newLog: WaterLog = {
        id: tempId,
        userId: 'guest',
        amount,
        timestamp: timestampStr,
        type,
        ...(note ? { note } : {})
      };
      const updatedLogs = [newLog, ...logs];
      setLogs(updatedLogs);
      localStorage.setItem('water_logs', JSON.stringify(updatedLogs));
    }
  };

  // Action: Delete Log Entry
  const handleDeleteLog = async (id: string) => {
    if (user) {
      // Cloud Delete
      setIsSyncing(true);
      const logDocRef = doc(db, 'users', user.uid, 'logs', id);
      try {
        await deleteDoc(logDocRef);
      } catch (err) {
        setIsSyncing(false);
        handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/logs/${id}`);
      }
    } else {
      // Local Delete
      const updatedLogs = logs.filter(log => log.id !== id);
      setLogs(updatedLogs);
      localStorage.setItem('water_logs', JSON.stringify(updatedLogs));
    }
  };

  // Action: Modify Hydration Goal
  const handleUpdateTarget = async (newTarget: number) => {
    setDailyTarget(newTarget);
    if (user) {
      // Cloud Update
      setIsSyncing(true);
      const goalDocRef = doc(db, 'users', user.uid, 'goals', 'daily');
      try {
        await setDoc(goalDocRef, {
          userId: user.uid,
          dailyTarget: newTarget,
          updatedAt: serverTimestamp()
        });
      } catch (err) {
        setIsSyncing(false);
        handleFirestoreError(err, OperationType.WRITE, `users/${user.uid}/goals/daily`);
      }
    } else {
      // Local Update
      localStorage.setItem('water_target_goal', newTarget.toString());
    }
  };

  // Filter out logs that occurred today (for current hydration status)
  const isToday = (isoString: string) => {
    const d = new Date(isoString);
    const today = new Date();
    return d.getDate() === today.getDate() &&
           d.getMonth() === today.getMonth() &&
           d.getFullYear() === today.getFullYear();
  };

  const todayLogs = logs.filter(log => isToday(log.timestamp));
  const todayTotal = todayLogs.reduce((sum, log) => sum + log.amount, 0);

  // Streak calculation (consecutive days with total >= dailyTarget)
  const getStreak = () => {
    let streak = 0;
    const today = new Date();
    
    // Sort all logs by day
    const dailyTotals: { [dateStr: string]: number } = {};
    logs.forEach(log => {
      const dateStr = new Date(log.timestamp).toISOString().split('T')[0];
      dailyTotals[dateStr] = (dailyTotals[dateStr] || 0) + log.amount;
    });

    // Check back day by day
    let currentCheck = new Date(today);
    
    while (true) {
      const dateStr = currentCheck.toISOString().split('T')[0];
      const dayTotal = dailyTotals[dateStr] || 0;
      
      if (dayTotal >= dailyTarget) {
        streak++;
        // Go to previous day
        currentCheck.setDate(currentCheck.getDate() - 1);
      } else {
        // If it's today and goal hasn't been met yet, streak could still be alive from yesterday
        if (dateStr === today.toISOString().split('T')[0]) {
          currentCheck.setDate(currentCheck.getDate() - 1);
          const yesterdayStr = currentCheck.toISOString().split('T')[0];
          const yesterdayTotal = dailyTotals[yesterdayStr] || 0;
          if (yesterdayTotal >= dailyTarget) {
            // Keep going from yesterday
            continue;
          }
        }
        break;
      }
    }
    return streak;
  };

  const currentStreak = getStreak();

  return (
    <div id="water-tracker-workspace" className="min-h-screen bg-sky-50 text-sky-950 flex flex-col antialiased">
      <main className="flex-grow w-full max-w-5xl mx-auto px-4 py-6 md:py-10 flex flex-col gap-8">
        
        {/* Top Sync & Config Bar */}
        <AuthBar 
          user={user} 
          dailyTarget={dailyTarget} 
          onUpdateTarget={handleUpdateTarget} 
          isSyncing={isSyncing}
          onAuthTriggered={() => setIsSyncing(true)}
        />

        {loading ? (
          <div className="flex-grow flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-10 h-10 border-4 border-sky-200 border-t-sky-500 rounded-full animate-spin" />
            <p className="text-sm font-bold text-sky-500">Syncing with AquaPulse...</p>
          </div>
        ) : (
          <div className="flex-grow grid grid-cols-12 gap-8 items-start">
            
            {/* Left Section: Progress Visualization (col-span-7) */}
            <div className="col-span-12 lg:col-span-7 flex flex-col gap-6">
              <WaterWave currentAmount={todayTotal} dailyTarget={dailyTarget} />
              <WaterAnalytics logs={logs} dailyTarget={dailyTarget} />
            </div>

            {/* Right Section: Controls & Activity (col-span-5) */}
            <div className="col-span-12 lg:col-span-5 flex flex-col gap-6">
              
              {/* Dynamic Streak Card styled like the Design's Alert Toggle */}
              {currentStreak > 0 && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-yellow-300 rounded-[32px] p-5 flex items-center justify-between shadow-sm border border-yellow-200/40"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl animate-bounce">🔥</span>
                    <div>
                      <p className="font-black text-yellow-900 leading-tight">Active Streak</p>
                      <p className="text-xs text-yellow-800 font-semibold">{currentStreak} Day{currentStreak > 1 ? 's' : ''} Hydrated!</p>
                    </div>
                  </div>
                  <div className="bg-yellow-400/50 px-3 py-1.5 rounded-2xl text-yellow-900 font-black text-sm">
                    Keep it up!
                  </div>
                </motion.div>
              )}

              {/* Presets and custom logger */}
              <WaterControls onAddWater={handleAddWater} />

              {/* History log entries */}
              <WaterHistory 
                logs={todayLogs} 
                onDeleteLog={handleDeleteLog} 
                dailyGoal={dailyTarget} 
              />

            </div>
          </div>
        )}
      </main>
    </div>
  );
}
