import { DayStat, Habit, HabitStats, HabitTemplate } from '../types/habit';

export const HABIT_CATEGORIES = [
  'Здоровье',
  'Спорт',
  'Развитие',
  'Осознанность',
  'Быт',
] as const;

export const HABIT_UNITS = [
  'раз',
  'стакан',
  'мин',
  'стр.',
  'км',
  'шаг',
] as const;

export const HABIT_TEMPLATES: HabitTemplate[] = [
  { name: 'Выпить стакан воды', category: 'Здоровье', unit: 'стакан', dailyGoal: 8 },
  { name: 'Утренняя зарядка', category: 'Спорт', unit: 'мин', dailyGoal: 15 },
  { name: 'Чтение книги', category: 'Развитие', unit: 'стр.', dailyGoal: 20 },
  { name: 'Прогулка на улице', category: 'Здоровье', unit: 'мин', dailyGoal: 30 },
  { name: 'Без сладкого', category: 'Здоровье', unit: 'раз', dailyGoal: 1 },
  { name: 'Дыхательная пауза', category: 'Осознанность', unit: 'раз', dailyGoal: 2 },
];

const WEEKDAYS_SHORT = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const MONTHS_GENITIVE = [
  'января',
  'февраля',
  'марта',
  'апреля',
  'мая',
  'июня',
  'июля',
  'августа',
  'сентября',
  'октября',
  'ноября',
  'декабря',
];

export function toDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayKey(): string {
  return toDateKey(new Date());
}

export function addDays(date: Date, offset: number): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() + offset);
  return copy;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatRussianDate(dateKey: string): string {
  const date = parseDateKey(dateKey);
  const todayKey = getTodayKey();
  const yesterdayKey = toDateKey(addDays(new Date(), -1));

  if (dateKey === todayKey) {
    return `Сегодня, ${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]}`;
  }
  if (dateKey === yesterdayKey) {
    return `Вчера, ${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]}`;
  }
  return `${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]}`;
}

export function formatResetDate(isoString: string): string {
  const date = new Date(isoString);
  const day = date.getDate();
  const month = MONTHS_GENITIVE[date.getMonth()];
  const hours = String(date.getHours()).padStart(2, '0');
  const mins = String(date.getMinutes()).padStart(2, '0');
  return `${day} ${month} в ${hours}:${mins}`;
}

export function pluralize(count: number, forms: [string, string, string]): string {
  const abs = Math.abs(count) % 100;
  const n1 = abs % 10;
  if (abs > 10 && abs < 20) return forms[2];
  if (n1 > 1 && n1 < 5) return forms[1];
  if (n1 === 1) return forms[0];
  return forms[2];
}

export function formatUnit(count: number, unit: string): string {
  switch (unit) {
    case 'раз':
      return `${count} ${pluralize(count, ['раз', 'раза', 'раз'])}`;
    case 'стакан':
      return `${count} ${pluralize(count, ['стакан', 'стакана', 'стаканов'])}`;
    case 'шаг':
      return `${count} ${pluralize(count, ['шаг', 'шага', 'шагов'])}`;
    case 'день':
      return `${count} ${pluralize(count, ['день', 'дня', 'дней'])}`;
    default:
      return `${count} ${unit}`;
  }
}

export function getRecentDateStrip(daysCount = 7): DayStat[] {
  const today = new Date();
  const result: DayStat[] = [];
  for (let i = daysCount - 1; i >= 0; i--) {
    const d = addDays(today, -i);
    const key = toDateKey(d);
    result.push({
      dateKey: key,
      shortWeekday: WEEKDAYS_SHORT[d.getDay()],
      dayNumber: d.getDate(),
      fullDateLabel: formatRussianDate(key),
      value: 0,
      goalMet: false,
    });
  }
  return result;
}

export function computeHabitStats(habit: Habit, referenceDateKey = getTodayKey()): HabitStats {
  const today = new Date();
  const goal = Math.max(1, habit.dailyGoal);

  const buildWindow = (days: number): DayStat[] => {
    const list: DayStat[] = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = addDays(today, -i);
      const key = toDateKey(d);
      const value = habit.history[key] || 0;
      list.push({
        dateKey: key,
        shortWeekday: WEEKDAYS_SHORT[d.getDay()],
        dayNumber: d.getDate(),
        fullDateLabel: `${d.getDate()} ${MONTHS_GENITIVE[d.getMonth()]}`,
        value,
        goalMet: value >= goal,
      });
    }
    return list;
  };

  const last14Days = buildWindow(14);
  const last28Days = buildWindow(28);

  const historyValues = Object.values(habit.history);
  const totalAllTime = historyValues.reduce((acc, v) => acc + v, 0);
  const activeDaysCount = historyValues.filter((v) => v > 0).length;

  const completedDays14 = last14Days.filter((d) => d.goalMet).length;
  const completionRate14Days = Math.round((completedDays14 / 14) * 100);
  const sum14 = last14Days.reduce((acc, d) => acc + d.value, 0);
  const averagePerDay14 = Math.round((sum14 / 14) * 10) / 10;

  // Current streak (consecutive days meeting goal up to today or yesterday)
  let currentStreak = 0;
  const todayKey = getTodayKey();
  const todayMet = (habit.history[todayKey] || 0) >= goal;
  let offset = todayMet ? 0 : -1;

  while (true) {
    const key = toDateKey(addDays(today, offset));
    if ((habit.history[key] || 0) >= goal) {
      currentStreak += 1;
      offset -= 1;
    } else {
      break;
    }
    if (currentStreak > 3650) break;
  }

  // Best streak across recorded history
  const sortedKeys = Object.keys(habit.history)
    .filter((k) => (habit.history[k] || 0) >= goal)
    .sort();

  let bestStreak = 0;
  let running = 0;
  let prevDate: Date | null = null;

  for (const key of sortedKeys) {
    const currDate = parseDateKey(key);
    if (prevDate) {
      const diffDays = Math.round(
        (currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      if (diffDays === 1) {
        running += 1;
      } else {
        running = 1;
      }
    } else {
      running = 1;
    }
    if (running > bestStreak) {
      bestStreak = running;
    }
    prevDate = currDate;
  }

  return {
    totalAllTime,
    currentCounter: habit.count,
    todayCount: habit.history[referenceDateKey] || 0,
    currentStreak,
    bestStreak: Math.max(bestStreak, currentStreak),
    completionRate14Days,
    completedDays14,
    averagePerDay14,
    activeDaysCount,
    last14Days,
    last28Days,
  };
}

const STORAGE_KEY = 'rostok_habits_v1';

function createInitialHistory(offsetsAndValues: Array<[number, number]>): Record<string, number> {
  const today = new Date();
  const history: Record<string, number> = {};
  for (const [offset, val] of offsetsAndValues) {
    if (val > 0) {
      history[toDateKey(addDays(today, offset))] = val;
    }
  }
  return history;
}

export function getDefaultHabits(): Habit[] {
  const now = new Date().toISOString();

  const h1History = createInitialHistory([
    [-11, 6],
    [-10, 8],
    [-9, 8],
    [-8, 7],
    [-7, 8],
    [-6, 8],
    [-5, 6],
    [-4, 8],
    [-3, 8],
    [-2, 8],
    [-1, 8],
    [0, 5],
  ]);

  const h2History = createInitialHistory([
    [-9, 1],
    [-8, 1],
    [-6, 1],
    [-5, 1],
    [-4, 1],
    [-2, 1],
    [-1, 1],
    [0, 1],
  ]);

  const h3History = createInitialHistory([
    [-12, 15],
    [-10, 20],
    [-8, 25],
    [-7, 20],
    [-5, 10],
    [-4, 20],
    [-3, 22],
    [-1, 20],
    [0, 12],
  ]);

  const h4History = createInitialHistory([
    [-6, 30],
    [-5, 35],
    [-3, 30],
    [-2, 40],
    [-1, 30],
  ]);

  const sumValues = (obj: Record<string, number>) =>
    Object.values(obj).reduce((a, b) => a + b, 0);

  return [
    {
      id: 'habit-water',
      name: 'Выпить стакан воды',
      category: 'Здоровье',
      unit: 'стакан',
      dailyGoal: 8,
      count: sumValues(h1History),
      history: h1History,
      createdAt: now,
    },
    {
      id: 'habit-exercise',
      name: 'Утренняя зарядка',
      category: 'Спорт',
      unit: 'раз',
      dailyGoal: 1,
      count: sumValues(h2History),
      history: h2History,
      createdAt: now,
    },
    {
      id: 'habit-reading',
      name: 'Чтение книги',
      category: 'Развитие',
      unit: 'стр.',
      dailyGoal: 20,
      count: sumValues(h3History),
      history: h3History,
      createdAt: now,
    },
    {
      id: 'habit-walk',
      name: 'Прогулка на свежем воздухе',
      category: 'Здоровье',
      unit: 'мин',
      dailyGoal: 30,
      count: sumValues(h4History),
      history: h4History,
      createdAt: now,
    },
  ];
}

export function loadHabits(): Habit[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const defaults = getDefaultHabits();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaults));
      return defaults;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // ignore storage errors and fall back to defaults
  }
  return getDefaultHabits();
}

export function saveHabits(habits: Habit[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  } catch {
    // ignore quota errors
  }
}
