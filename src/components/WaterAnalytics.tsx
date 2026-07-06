import React, { useState } from 'react';
import { WaterLog } from '../types';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  ReferenceLine,
  Cell
} from 'recharts';
import { Calendar, BarChart2, TrendingUp, Award, Droplet, Clock, PieChart } from 'lucide-react';

interface WaterAnalyticsProps {
  logs: WaterLog[];
  dailyTarget: number;
}

type TabType = 'weekly' | 'monthly';

export default function WaterAnalytics({ logs, dailyTarget }: WaterAnalyticsProps) {
  const [activeTab, setActiveTab] = useState<TabType>('weekly');

  // --- 1. HOURLY BREAKDOWN OF TODAY ---
  const getHourlyBreakdown = () => {
    const hourlyData = [
      { label: 'Morning (6am-12pm)', amount: 0, percentage: 0 },
      { label: 'Afternoon (12pm-6pm)', amount: 0, percentage: 0 },
      { label: 'Evening (6pm-12am)', amount: 0, percentage: 0 },
      { label: 'Night (12am-6am)', amount: 0, percentage: 0 },
    ];

    const today = new Date().toDateString();
    const todayLogs = logs.filter(log => new Date(log.timestamp).toDateString() === today);
    const totalToday = todayLogs.reduce((sum, log) => sum + log.amount, 0);

    todayLogs.forEach(log => {
      const hour = new Date(log.timestamp).getHours();
      if (hour >= 6 && hour < 12) {
        hourlyData[0].amount += log.amount;
      } else if (hour >= 12 && hour < 18) {
        hourlyData[1].amount += log.amount;
      } else if (hour >= 18 && hour < 24) {
        hourlyData[2].amount += log.amount;
      } else {
        hourlyData[3].amount += log.amount;
      }
    });

    if (totalToday > 0) {
      hourlyData.forEach(item => {
        item.percentage = Math.round((item.amount / totalToday) * 100);
      });
    }

    return { hourlyData, totalToday };
  };

  const { hourlyData, totalToday } = getHourlyBreakdown();

  // --- 2. VESSEL BREAKDOWN FOR PROGRESS ---
  const getVesselBreakdown = () => {
    const vesselStats: { [key: string]: number } = {
      cup: 0,
      glass: 0,
      bottle: 0,
      'large bottle': 0,
      custom: 0
    };

    logs.forEach(log => {
      const type = log.type.toLowerCase();
      if (type in vesselStats) {
        vesselStats[type] += log.amount;
      } else {
        vesselStats['custom'] += log.amount;
      }
    });

    const totalAllTime = Object.values(vesselStats).reduce((s, a) => s + a, 0);
    return { vesselStats, totalAllTime };
  };

  const { vesselStats, totalAllTime } = getVesselBreakdown();

  // --- 3. WEEKLY TRENDS (LAST 7 DAYS) ---
  const getWeeklyData = () => {
    const data = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      
      const dayLogs = logs.filter(log => {
        const logDateStr = new Date(log.timestamp).toISOString().split('T')[0];
        return logDateStr === dateStr;
      });

      const dayTotal = dayLogs.reduce((sum, log) => sum + log.amount, 0);
      const weekday = d.toLocaleDateString([], { weekday: 'short' });

      data.push({
        name: weekday,
        fullDate: d.toLocaleDateString([], { month: 'short', day: 'numeric' }),
        amount: dayTotal,
        goal: dailyTarget,
      });
    }
    return data;
  };

  // --- 4. MONTHLY TRENDS (LAST 30 DAYS) ---
  const getMonthlyData = () => {
    const data = [];
    const today = new Date();

    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      
      const dayLogs = logs.filter(log => {
        const logDateStr = new Date(log.timestamp).toISOString().split('T')[0];
        return logDateStr === dateStr;
      });

      const dayTotal = dayLogs.reduce((sum, log) => sum + log.amount, 0);
      const dayLabel = d.toLocaleDateString([], { month: 'short', day: 'numeric' });

      data.push({
        name: dayLabel,
        amount: dayTotal,
        goal: dailyTarget,
      });
    }
    return data;
  };

  const weeklyData = getWeeklyData();
  const monthlyData = getMonthlyData();

  // --- 5. KEY INSIGHTS CALCULATION ---
  const getInsights = () => {
    // Unique dates in logs
    const dateTotals: { [date: string]: number } = {};
    logs.forEach(log => {
      const dStr = new Date(log.timestamp).toISOString().split('T')[0];
      dateTotals[dStr] = (dateTotals[dStr] || 0) + log.amount;
    });

    const totalDaysLogged = Object.keys(dateTotals).length;
    const allIntakes = Object.values(dateTotals);
    
    const averageIntake = totalDaysLogged > 0 
      ? Math.round(allIntakes.reduce((sum, val) => sum + val, 0) / totalDaysLogged) 
      : 0;

    const maxIntake = allIntakes.length > 0 ? Math.max(...allIntakes) : 0;
    
    const daysGoalAchieved = allIntakes.filter(val => val >= dailyTarget).length;
    const achievementRate = totalDaysLogged > 0 
      ? Math.round((daysGoalAchieved / totalDaysLogged) * 100) 
      : 0;

    return { averageIntake, maxIntake, achievementRate, totalDaysLogged };
  };

  const { averageIntake, maxIntake, achievementRate, totalDaysLogged } = getInsights();

  return (
    <div id="water-analytics" className="bg-white rounded-[40px] p-6 md:p-8 shadow-md border border-sky-50 flex flex-col gap-6 w-full">
      
      {/* Title & Toggle Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-black text-sky-900 flex items-center gap-2">
            <BarChart2 className="w-5 h-5 text-sky-500" /> Hydration Analytics
          </h3>
          <p className="text-xs text-sky-400 font-semibold uppercase tracking-wider mt-0.5">Visualize your hydration trends</p>
        </div>

        {/* Chart Period Selector */}
        <div className="flex bg-sky-50 p-1 rounded-2xl border border-sky-100 self-start sm:self-center">
          <button
            onClick={() => setActiveTab('weekly')}
            className={`px-4 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'weekly' 
                ? 'bg-sky-500 text-white shadow-sm' 
                : 'text-sky-500 hover:text-sky-600'
            }`}
          >
            Weekly
          </button>
          <button
            onClick={() => setActiveTab('monthly')}
            className={`px-4 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer ${
              activeTab === 'monthly' 
                ? 'bg-sky-500 text-white shadow-sm' 
                : 'text-sky-500 hover:text-sky-600'
            }`}
          >
            Monthly
          </button>
        </div>
      </div>

      {/* Recharts Area Chart container */}
      <div id="recharts-trend-container" className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {activeTab === 'weekly' ? (
            <BarChart data={weeklyData} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
              <XAxis 
                dataKey="name" 
                stroke="#94a3b8" 
                fontSize={11} 
                tickLine={false} 
                axisLine={false}
                fontFamily="sans-serif"
                fontWeight="bold"
              />
              <YAxis 
                stroke="#94a3b8" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false}
                tickFormatter={(val) => `${val}ml`}
                fontFamily="sans-serif"
              />
              <Tooltip 
                cursor={{ fill: '#f0f9ff', radius: 12 }}
                contentStyle={{ 
                  backgroundColor: '#ffffff', 
                  borderRadius: '16px', 
                  border: '1px solid #e0f2fe',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)',
                  fontFamily: 'sans-serif'
                }}
                labelStyle={{ fontWeight: 'black', color: '#0c4a6e' }}
                itemStyle={{ color: '#0ea5e9', fontWeight: 'bold' }}
                formatter={(value: any) => [`${value} ml`, 'Intake']}
              />
              <ReferenceLine y={dailyTarget} stroke="#f59e0b" strokeDasharray="5 5" label={{ value: 'Goal', position: 'insideTopRight', fill: '#d97706', fontSize: 10, fontWeight: 'bold' }} />
              <Bar dataKey="amount" fill="#0ea5e9" radius={[10, 10, 0, 0]}>
                {weeklyData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.amount >= dailyTarget ? '#0284c7' : '#0ea5e9'} 
                  />
                ))}
              </Bar>
            </BarChart>
          ) : (
            <AreaChart data={monthlyData} margin={{ top: 10, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorIntake" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="name" 
                stroke="#94a3b8" 
                fontSize={9} 
                tickLine={false} 
                axisLine={false}
                interval={4}
                fontFamily="sans-serif"
              />
              <YAxis 
                stroke="#94a3b8" 
                fontSize={10} 
                tickLine={false} 
                axisLine={false}
                tickFormatter={(val) => `${val}ml`}
                fontFamily="sans-serif"
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#ffffff', 
                  borderRadius: '16px', 
                  border: '1px solid #e0f2fe',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)',
                  fontFamily: 'sans-serif'
                }}
                labelStyle={{ fontWeight: 'black', color: '#0c4a6e' }}
                itemStyle={{ color: '#0ea5e9', fontWeight: 'bold' }}
                formatter={(value: any) => [`${value} ml`, 'Intake']}
              />
              <ReferenceLine y={dailyTarget} stroke="#f59e0b" strokeDasharray="4 4" />
              <Area type="monotone" dataKey="amount" stroke="#0ea5e9" strokeWidth={3} fillOpacity={1} fill="url(#colorIntake)" />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Grid: Daily Hourly Breakdown + Insights Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
        
        {/* Hourly Breakdown & Progress Bars */}
        <div id="hourly-breakdown" className="bg-sky-50/50 p-5 rounded-3xl border border-sky-100/50 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-sky-500" />
            <h4 className="text-xs font-black uppercase tracking-wider text-sky-900">Today's Progress Bars</h4>
          </div>

          <div className="flex flex-col gap-3">
            {hourlyData.map((item, index) => (
              <div key={index} className="flex flex-col gap-1">
                <div className="flex justify-between items-center text-xs font-bold text-sky-800">
                  <span>{item.label}</span>
                  <span>{item.amount} ml ({item.percentage}%)</span>
                </div>
                <div className="w-full h-2 bg-sky-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-sky-500 rounded-full transition-all duration-500"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
              </div>
            ))}
            {totalToday === 0 && (
              <p className="text-xs text-sky-400 font-medium text-center py-2 italic">
                No logs recorded yet today to show hourly breakdown.
              </p>
            )}
          </div>
        </div>

        {/* High-level Insights & KPI cards */}
        <div id="hydration-insights" className="bg-sky-50/50 p-5 rounded-3xl border border-sky-100/50 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            <h4 className="text-xs font-black uppercase tracking-wider text-sky-900">Hydration Insights</h4>
          </div>

          <div className="grid grid-cols-2 gap-3 h-full">
            <div className="bg-white p-3 rounded-2xl border border-sky-100/30 flex flex-col justify-between">
              <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider">Avg. Intake</span>
              <div className="mt-1">
                <span className="text-base font-black text-sky-950">{averageIntake.toLocaleString()} ml</span>
                <span className="text-[9px] text-sky-400 block font-semibold mt-0.5">per active day</span>
              </div>
            </div>

            <div className="bg-white p-3 rounded-2xl border border-sky-100/30 flex flex-col justify-between">
              <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider">Goal Success</span>
              <div className="mt-1">
                <span className="text-base font-black text-emerald-600">{achievementRate}%</span>
                <span className="text-[9px] text-sky-400 block font-semibold mt-0.5">of days achieved</span>
              </div>
            </div>

            <div className="bg-white p-3 rounded-2xl border border-sky-100/30 flex flex-col justify-between">
              <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider">Best Intake</span>
              <div className="mt-1">
                <span className="text-base font-black text-sky-950">{maxIntake.toLocaleString()} ml</span>
                <span className="text-[9px] text-sky-400 block font-semibold mt-0.5">single day record</span>
              </div>
            </div>

            <div className="bg-white p-3 rounded-2xl border border-sky-100/30 flex flex-col justify-between">
              <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider">Total Volume</span>
              <div className="mt-1">
                <span className="text-base font-black text-indigo-600">{(totalAllTime / 1000).toFixed(1)} L</span>
                <span className="text-[9px] text-sky-400 block font-semibold mt-0.5">all-time intake</span>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
