export interface WaterLog {
  id: string;
  userId: string;
  amount: number; // in milliliters (ml)
  timestamp: string; // ISO String (or serialized timestamp)
  type: 'cup' | 'bottle' | 'jug' | 'custom' | string;
  note?: string;
}

export interface WaterGoal {
  userId: string;
  dailyTarget: number; // in milliliters (ml), default e.g. 2000
  updatedAt: string; // ISO String
}

export interface DailySummary {
  date: string; // YYYY-MM-DD
  totalAmount: number;
  target: number;
}
