import { BarChart3, RotateCcw } from 'lucide-react';
import { Habit } from '../types/habit';
import {
  addDays,
  computeHabitStats,
  formatUnit,
  getTodayKey,
  pluralize,
  toDateKey,
} from '../utils/habits';

interface OverviewStatsViewProps {
  habits: Habit[];
  onSelectHabit: (habit: Habit) => void;
  onRequestReset: (habit: Habit) => void;
}

const WEEKDAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];

export function OverviewStatsView({
  habits,
  onSelectHabit,
  onRequestReset,
}: OverviewStatsViewProps) {
  const todayKey = getTodayKey();
  const today = new Date();

  const totalCountersSum = habits.reduce((acc, h) => acc + h.count, 0);
  const completedTodayCount = habits.filter(
    (h) => (h.history[todayKey] || 0) >= h.dailyGoal
  ).length;

  const habitStatsList = habits.map((h) => ({
    habit: h,
    stats: computeHabitStats(h, todayKey),
  }));

  const bestOverallStreak = habitStatsList.reduce(
    (max, item) => Math.max(max, item.stats.bestStreak),
    0
  );

  const avgRate14 =
    habitStatsList.length > 0
      ? Math.round(
          habitStatsList.reduce((acc, i) => acc + i.stats.completionRate14Days, 0) /
            habitStatsList.length
        )
      : 0;

  // 7-day combined goals completed
  const last7Days = Array.from({ length: 7 }, (_, idx) => {
    const d = addDays(today, -(6 - idx));
    const key = toDateKey(d);
    const goalsMet = habits.filter((h) => (h.history[key] || 0) >= h.dailyGoal).length;
    const totalTaps = habits.reduce((acc, h) => acc + (h.history[key] || 0), 0);
    return {
      key,
      label: WEEKDAYS[d.getDay()],
      dayNum: d.getDate(),
      goalsMet,
      totalTaps,
    };
  });

  const maxGoalsPossible = Math.max(1, habits.length);

  if (habits.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-[#D5EBD9] p-8 text-center">
        <BarChart3 className="w-10 h-10 text-[#63C776] mx-auto" aria-hidden="true" />
        <h2 className="mt-3 text-lg font-bold text-[#122B18]">
          Пока нет данных для статистики
        </h2>
        <p className="mt-1 text-sm text-[#4C6E54]">
          Добавьте первую привычку, чтобы видеть графики и прогресс по дням.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-2xl border border-[#D5EBD9] p-4">
          <div className="text-xs text-[#4C6E54]">Сумма всех счетчиков</div>
          <div className="mt-1.5 font-mono text-2xl sm:text-3xl font-bold text-[#122B18] tabular-nums">
            {totalCountersSum}
          </div>
          <div className="mt-1 text-xs text-[#5B7A62] tabular-nums">
            Привычек: {habits.length}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#D5EBD9] p-4">
          <div className="text-xs text-[#4C6E54]">Выполнено сегодня</div>
          <div className="mt-1.5 font-mono text-2xl sm:text-3xl font-bold text-[#122B18] tabular-nums">
            {completedTodayCount} / {habits.length}
          </div>
          <div className="mt-1 text-xs text-[#5B7A62]">Целей за день</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#D5EBD9] p-4">
          <div className="text-xs text-[#4C6E54]">Регулярность (14 дн.)</div>
          <div className="mt-1.5 font-mono text-2xl sm:text-3xl font-bold text-[#122B18] tabular-nums">
            {avgRate14}%
          </div>
          <div className="mt-1 text-xs text-[#5B7A62]">В среднем по всем</div>
        </div>

        <div className="bg-white rounded-2xl border border-[#D5EBD9] p-4">
          <div className="text-xs text-[#4C6E54]">Лучшая серия</div>
          <div className="mt-1.5 font-mono text-2xl sm:text-3xl font-bold text-[#122B18] tabular-nums">
            {bestOverallStreak}{' '}
            <span className="font-sans text-base font-medium">
              {pluralize(bestOverallStreak, ['день', 'дня', 'дней'])}
            </span>
          </div>
          <div className="mt-1 text-xs text-[#5B7A62]">Максимум подряд</div>
        </div>
      </div>

      {/* 7-day Overall Chart */}
      <section className="bg-white rounded-3xl border border-[#D5EBD9] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#122B18]">
              Выполнение целей за 7 дней
            </h2>
            <p className="text-xs text-[#4C6E54] mt-0.5">
              Сколько привычек достигали дневной цели каждый день
            </p>
          </div>
        </div>

        <div className="h-40 flex items-end justify-between gap-2 sm:gap-4 pt-2">
          {last7Days.map((day) => {
            const pct = Math.round((day.goalsMet / maxGoalsPossible) * 100);
            const barHeight = day.goalsMet === 0 ? 6 : Math.max(16, pct);
            return (
              <div
                key={day.key}
                className="flex-1 h-full flex flex-col items-center justify-end"
              >
                <span className="font-mono text-xs font-semibold text-[#2B5335] tabular-nums mb-1.5">
                  {day.goalsMet}
                </span>
                <div className="w-full max-w-[44px] flex-1 flex items-end bg-[#F2FAF4] rounded-xl overflow-hidden p-1">
                  <div
                    style={{ height: `${barHeight}%` }}
                    className={`w-full rounded-lg transition-all duration-200 ${
                      day.goalsMet >= habits.length
                        ? 'bg-[#5CC470]'
                        : day.goalsMet > 0
                        ? 'bg-[#8CE09A]'
                        : 'bg-[#DCEEE0]'
                    }`}
                  />
                </div>
                <div className="mt-2 text-center">
                  <div className="text-xs font-medium text-[#2A5234]">{day.label}</div>
                  <div className="font-mono text-[11px] text-[#5B7A62] tabular-nums">
                    {day.dayNum}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Per-habit Breakdown List */}
      <section className="bg-white rounded-3xl border border-[#D5EBD9] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#EDF7EF]">
          <h2 className="text-base sm:text-lg font-bold text-[#122B18]">
            Сводка по каждой привычке
          </h2>
          <p className="text-xs text-[#4C6E54] mt-0.5">
            Нажмите на любую привычку, чтобы открыть подробный график
          </p>
        </div>

        <div className="divide-y divide-[#EDF7EF]">
          {habitStatsList.map(({ habit, stats }) => (
            <div
              key={habit.id}
              className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#F8FCF9] transition-colors"
            >
              <button
                type="button"
                onClick={() => onSelectHabit(habit)}
                className="text-left min-w-0 flex-1 focus-visible:outline-2 focus-visible:outline-[#3D9A50] rounded-lg"
              >
                <div className="flex items-center gap-2 text-xs text-[#4C6E54]">
                  <span>{habit.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    Цель: {formatUnit(habit.dailyGoal, habit.unit)}
                  </span>
                </div>
                <div className="mt-0.5 text-base font-semibold text-[#122B18] truncate">
                  {habit.name}
                </div>
              </button>

              <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 shrink-0">
                <div className="text-left sm:text-right">
                  <div className="text-[11px] text-[#5B7A62]">Счетчик</div>
                  <div className="font-mono text-lg font-bold text-[#122B18] tabular-nums">
                    {habit.count}
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <div className="text-[11px] text-[#5B7A62]">За 14 дн.</div>
                  <div className="font-mono text-lg font-bold text-[#245C31] tabular-nums">
                    {stats.completionRate14Days}%
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <div className="text-[11px] text-[#5B7A62]">Серия</div>
                  <div className="font-mono text-lg font-bold text-[#122B18] tabular-nums">
                    {stats.currentStreak} дн.
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onRequestReset(habit)}
                  disabled={habit.count === 0 && stats.todayCount === 0}
                  title="Обнулить счетчик"
                  aria-label={`Обнулить счетчик привычки ${habit.name}`}
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#526E58] hover:text-[#9B2C2C] hover:bg-[#FEF2F2] disabled:opacity-35 disabled:pointer-events-none transition-colors"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
