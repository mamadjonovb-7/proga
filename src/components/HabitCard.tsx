import { BarChart3, Check, Minus, Plus, RotateCcw } from 'lucide-react';
import { Habit } from '../types/habit';
import { computeHabitStats, formatUnit, pluralize } from '../utils/habits';

interface HabitCardProps {
  habit: Habit;
  selectedDateKey: string;
  isSelected: boolean;
  onSelect: (habit: Habit) => void;
  onIncrement: (habitId: string, amount?: number) => void;
  onDecrement: (habitId: string) => void;
  onRequestReset: (habit: Habit) => void;
}

export function HabitCard({
  habit,
  selectedDateKey,
  isSelected,
  onSelect,
  onIncrement,
  onDecrement,
  onRequestReset,
}: HabitCardProps) {
  const stats = computeHabitStats(habit, selectedDateKey);
  const progress = Math.min(100, Math.round((stats.todayCount / Math.max(1, habit.dailyGoal)) * 100));
  const goalMet = stats.todayCount >= habit.dailyGoal;

  return (
    <article
      className={`group rounded-2xl bg-white transition-colors duration-150 ${
        isSelected
          ? 'border-2 border-[#63C776] shadow-sm shadow-[#63C776]/10'
          : 'border border-[#D5EBD9] hover:border-[#9ADBA7]'
      }`}
    >
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelect(habit)}
            className="min-w-0 flex-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D9A50] rounded-lg"
          >
            <div className="flex items-center gap-2 text-xs text-[#4C6E54]">
              <span className="truncate">{habit.category}</span>
              <span aria-hidden="true">·</span>
              <span className="whitespace-nowrap shrink-0 tabular-nums">
                Цель: {formatUnit(habit.dailyGoal, habit.unit)} в день
              </span>
            </div>
            <h3 className="mt-1 text-base sm:text-lg font-semibold text-[#122B18] leading-snug">
              {habit.name}
            </h3>
          </button>

          <div className="shrink-0 text-right">
            <div className="text-[11px] font-medium text-[#4C6E54]">Счетчик</div>
            <div className="font-mono text-2xl sm:text-[26px] font-bold leading-none text-[#122B18] tabular-nums mt-0.5">
              {habit.count}
            </div>
          </div>
        </div>

        {/* Daily progress bar */}
        <div className="mt-4">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-medium text-[#2A5234] tabular-nums">
              За день: {stats.todayCount} / {formatUnit(habit.dailyGoal, habit.unit)}
            </span>
            <span className="flex items-center gap-1 font-medium text-[#245C31] tabular-nums">
              {goalMet ? (
                <>
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                  <span>Выполнено</span>
                </>
              ) : (
                <span>{progress}%</span>
              )}
            </span>
          </div>
          <div
            className="h-2.5 w-full overflow-hidden rounded-full bg-[#E7F5EA]"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Прогресс привычки ${habit.name}`}
          >
            <div
              className={`h-full rounded-full transition-all duration-200 ${
                goalMet ? 'bg-[#63C776]' : 'bg-[#8CE09A]'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Tactile thumb-friendly controls */}
        <div className="mt-4 pt-3 border-t border-[#EDF7EF] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onDecrement(habit.id)}
              disabled={stats.todayCount <= 0 && habit.count <= 0}
              aria-label={`Уменьшить счетчик привычки ${habit.name}`}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-[#CFE7D4] bg-[#F6FBF7] text-[#1D4627] hover:bg-[#E7F5EA] active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D9A50]"
            >
              <Minus className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => onIncrement(habit.id, 1)}
              aria-label={`Увеличить счетчик привычки ${habit.name} на 1`}
              className="min-h-[44px] px-4 flex items-center justify-center gap-1.5 rounded-xl bg-[#8CE09A] hover:bg-[#7AD689] active:scale-[0.97] text-[#0E2914] font-semibold text-sm transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D9A50]"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
              <span>+1</span>
            </button>

            {stats.currentStreak > 0 && (
              <span className="hidden sm:inline-block ml-1 text-xs text-[#4C6E54] tabular-nums whitespace-nowrap">
                Серия: {stats.currentStreak} {pluralize(stats.currentStreak, ['день', 'дня', 'дней'])}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onRequestReset(habit)}
              disabled={habit.count === 0 && stats.todayCount === 0}
              title="Обнулить счетчик"
              aria-label={`Обнулить счетчик привычки ${habit.name}`}
              className="min-h-[44px] px-2.5 sm:px-3 flex items-center justify-center gap-1 rounded-xl text-xs font-medium text-[#526E58] hover:text-[#9B2C2C] hover:bg-[#FEF2F2] active:scale-[0.97] disabled:opacity-35 disabled:pointer-events-none transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D9A50]"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="sm:hidden">Сброс</span>
              <span className="hidden sm:inline">Обнулить</span>
            </button>

            <button
              type="button"
              onClick={() => onSelect(habit)}
              aria-label={`Статистика привычки ${habit.name}`}
              className={`min-h-[44px] px-2.5 sm:px-3 flex items-center justify-center gap-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3D9A50] ${
                isSelected
                  ? 'bg-[#DCF2E1] text-[#12351A]'
                  : 'bg-[#F3FAF4] text-[#224C2C] hover:bg-[#E3F4E6]'
              }`}
            >
              <BarChart3 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Статистика</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
