export type SubGoalFrequency = "daily" | "weekly" | "monthly" | "yearly";

export interface SubGoal {
  id: string;
  title: string;
  current: number;
  target: number; // se calcula automáticamente con startDate + endDate + frequency
  unit: string; // ej. 'días', 'veces', 'sesiones'
  frequency: SubGoalFrequency;
  daysOfWeek?: number[]; // solo se usa si frequency === 'weekly' (0=Dom..6=Sab)
  startDate?: string; // 'YYYY-MM-DD'
  endDate?: string; // 'YYYY-MM-DD'
  completedDates?: string[]; // ['2027-01-12']
  sharedChallengeId?: string;
  sharedInviteCode?: string;
}

export interface PrimaryGoal {
  id: string;
  title: string;
  color: string;
  icon: string;
  subGoals: SubGoal[];
}
