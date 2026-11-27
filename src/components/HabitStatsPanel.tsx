import { useState } from 'react';
import {
  Check,
  Minus,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { Habit } from '../types/habit';
import {
  computeHabitStats,
  formatResetDate,
  formatUnit,
  pluralize,
} from '../utils/habits';

interface HabitStatsPanelProps {
  habit: Habit;
  selectedDateKey: string;
  selectedDateLabel: string;
  isMobileSheet?: boolean;
  onCloseMobile?: () => void;
  onIncrement: (habitId: string, amount?: number) => void;
  onDecrement: (habitId: string) => void;
  onRequestReset: (habit: Habit) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (habitId: string) => void;
}

export function HabitStatsPanel({
  habit,
  selectedDateKey,
  selectedDateLabel,
  isMobileSheet = false,
  onCloseMobile,
  onIncrement,
  onDecrement,
  onRequestReset,
  onEdit,
  onDelete,
}: HabitStatsPanelProps) {
  const stats = computeHabitStats(habit, selectedDateKey);
  const [inspectedDayKey, setInspectedDayKey] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const progressPct = Math.min(
    100,
    Math.round((stats.todayCount / Math.max(1, habit.dailyGoal)) * 100)
  );
  const goalMet = stats.todayCount >= habit.dailyGoal;

  const max14Value = Math.max(
    habit.dailyGoal,
    ...stats.last14Days.map((d) => d.value),
    1
  );

  const inspectedDay =
    stats.last14Days.find((d) => d.dateKey === inspectedDayKey) ||
    stats.last14Days[stats.last14Days.length - 1];

  // SVG Ring geometry
  const ringSize = 84;
  const strokeWidth = 8;
  const radius = (ringSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPct / 100) * circumference;

  return (
    <div className="bg-white rounded-3xl border border-[#D5EBD9] overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-[#EDF7EF] flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-[#4C6E54]">
            <span>{habit.category}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              Цель: {formatUnit(habit.dailyGoal, habit.unit)} в день
            </span>
          </div>
          <h2 className="mt-1 text-lg sm:text-xl font-bold text-[#122B18] leading-snug">
            {habit.name}
          </h2>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(habit)}
            aria-label="Редактировать привычку"
            title="Редактировать"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#3E6347] hover:bg-[#EDF7EF] transition-colors"
          >
            <Pencil className="w-4 h-4" aria-hidden="true" />
          </button>

          {isMobileSheet && onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Закрыть статистику"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#3E6347] hover:bg-[#EDF7EF] transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="p-5 space-y-6">
        {/* Main Counter & Progress Ring */}
        <div className="flex items-center justify-between gap-4 p-4 rounded-2xl bg-[#F4FAF5] border border-[#DCEEE0]">
          <div className="flex items-center gap-4 min-w-0">
            <div className="relative w-[84px] h-[84px] shrink-0">
              <svg width={ringSize} height={ringSize} className="-rotate-90">
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={radius}
                  fill="none"
                  stroke="#DCEEE0"
                  strokeWidth={strokeWidth}
                />
                <circle
                  cx={ringSize / 2}
                  cy={ringSize / 2}
                  r={radius}
                  fill="none"
                  stroke={goalMet ? '#59C26D' : '#8CE09A'}
                  strokeWidth={strokeWidth}
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-base font-bold text-[#122B18] tabular-nums">
                  {progressPct}%
                </span>
              </div>
            </div>

            <div className="min-w-0">
              <div className="text-xs font-medium text-[#4C6E54]">
                Общий счетчик
              </div>
              <div className="font-mono text-3xl font-bold text-[#122B18] tabular-nums leading-tight">
                {habit.count}
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-[#2B5335] tabular-nums">
                <span>
                  {selectedDateLabel}: {stats.todayCount} / {habit.dailyGoal}
                </span>
                {goalMet && (
                  <span className="inline-flex items-center gap-0.5 font-semibold text-[#1F5E2D]">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                    Готово
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Counter Controls + Reset */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onDecrement(habit.id)}
            disabled={stats.todayCount <= 0 && habit.count <= 0}
            aria-label="Уменьшить на 1"
            className="min-h-[46px] min-w-[46px] flex items-center justify-center rounded-xl border border-[#CBE3D0] bg-white hover:bg-[#F3FAF4] text-[#1D4627] active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none transition-all"
          >
            <Minus className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onIncrement(habit.id, 1)}
            className="min-h-[46px] flex-1 px-4 flex items-center justify-center gap-1.5 rounded-xl bg-[#8CE09A] hover:bg-[#7AD689] active:scale-[0.98] text-[#0E2914] font-bold text-sm transition-all whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
            <span>Отметить +1</span>
          </button>

          {habit.dailyGoal >= 10 && (
            <button
              type="button"
              onClick={() => onIncrement(habit.id, 5)}
              className="min-h-[46px] px-3.5 flex items-center justify-center rounded-xl bg-[#DCF2E1] hover:bg-[#CBEAD2] active:scale-[0.98] text-[#143B1D] font-semibold text-sm transition-all whitespace-nowrap tabular-nums"
            >
              +5
            </button>
          )}

          <button
            type="button"
            onClick={() => onRequestReset(habit)}
            disabled={habit.count === 0 && stats.todayCount === 0}
            className="min-h-[46px] px-3.5 flex items-center justify-center gap-1.5 rounded-xl border border-[#F3D0CD] bg-[#FFF8F7] hover:bg-[#FEE4E2] text-[#912018] font-semibold text-xs sm:text-sm active:scale-[0.98] disabled:opacity-40 disabled:pointer-events-none transition-all whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Обнулить счетчик</span>
          </button>
        </div>

        {/* 4 Key Statistics Metrics */}
        <div>
          <h3 className="text-sm font-bold text-[#122B18] mb-3">
            Статистика по привычке
          </h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-[#F6FBF7] border border-[#E1F1E4]">
              <div className="text-xs text-[#4C6E54]">Всего выполнено</div>
              <div className="mt-1 font-mono text-xl font-bold text-[#122B18] tabular-nums">
                {stats.totalAllTime}
              </div>
              <div className="text-[11px] text-[#5B7A62] mt-0.5 tabular-nums">
                Активных дней: {stats.activeDaysCount}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F6FBF7] border border-[#E1F1E4]">
              <div className="text-xs text-[#4C6E54]">За 14 дней</div>
              <div className="mt-1 font-mono text-xl font-bold text-[#122B18] tabular-nums">
                {stats.completionRate14Days}%
              </div>
              <div className="text-[11px] text-[#5B7A62] mt-0.5 tabular-nums">
                Цель: {stats.completedDays14} из 14 дн.
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F6FBF7] border border-[#E1F1E4]">
              <div className="text-xs text-[#4C6E54]">Текущая серия</div>
              <div className="mt-1 font-mono text-xl font-bold text-[#122B18] tabular-nums">
                {stats.currentStreak}{' '}
                <span className="font-sans text-sm font-medium">
                  {pluralize(stats.currentStreak, ['день', 'дня', 'дней'])}
                </span>
              </div>
              <div className="text-[11px] text-[#5B7A62] mt-0.5 tabular-nums">
                Среднее: {stats.averagePerDay14} в день
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F6FBF7] border border-[#E1F1E4]">
              <div className="text-xs text-[#4C6E54]">Лучшая серия</div>
              <div className="mt-1 font-mono text-xl font-bold text-[#122B18] tabular-nums">
                {stats.bestStreak}{' '}
                <span className="font-sans text-sm font-medium">
                  {pluralize(stats.bestStreak, ['день', 'дня', 'дней'])}
                </span>
              </div>
              <div className="text-[11px] text-[#5B7A62] mt-0.5">
                Рекорд подряд
              </div>
            </div>
          </div>
        </div>

        {/* 14-day Interactive Bar Chart */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <h3 className="text-sm font-bold text-[#122B18]">
              Динамика за 14 дней
            </h3>
            {inspectedDay && (
              <span className="text-xs text-[#3C6144] tabular-nums">
                {inspectedDay.fullDateLabel}:{' '}
                <strong className="font-mono text-[#122B18]">
                  {formatUnit(inspectedDay.value, habit.unit)}
                </strong>
              </span>
            )}
          </div>

          <div className="p-3.5 rounded-2xl bg-[#F6FBF7] border border-[#E1F1E4]">
            <div className="h-32 flex items-end justify-between gap-1.5">
              {stats.last14Days.map((day) => {
                const heightPct =
                  day.value === 0
                    ? 4
                    : Math.max(12, Math.round((day.value / max14Value) * 100));
                const isInspected = inspectedDay?.dateKey === day.dateKey;
                return (
                  <button
                    key={day.dateKey}
                    type="button"
                    onClick={() => setInspectedDayKey(day.dateKey)}
                    title={`${day.fullDateLabel}: ${day.value}`}
                    aria-label={`${day.fullDateLabel}: ${day.value}`}
                    className="flex-1 h-full flex flex-col items-center justify-end group focus-visible:outline-2 focus-visible:outline-[#3D9A50] rounded"
                  >
                    <div className="w-full flex-1 flex items-end">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-full rounded-t-md transition-all duration-150 ${
                          day.value === 0
                            ? 'bg-[#DCEEE0]'
                            : day.goalMet
                            ? 'bg-[#63C776]'
                            : 'bg-[#9DE6AA]'
                        } ${
                          isInspected
                            ? 'ring-2 ring-[#256333] ring-offset-1'
                            : 'group-hover:opacity-85'
                        }`}
                      />
                    </div>
                    <span
                      className={`mt-1.5 font-mono text-[10px] tabular-nums ${
                        isInspected
                          ? 'font-bold text-[#122B18]'
                          : 'text-[#5B7A62]'
                      }`}
                    >
                      {day.dayNumber}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-2.5 flex items-center justify-between text-[11px] text-[#5B7A62]">
              <span>Нажмите на столбец для деталей</span>
              <span className="tabular-nums">
                Цель: {formatUnit(habit.dailyGoal, habit.unit)}
              </span>
            </div>
          </div>
        </div>

        {/* 28-day Heatmap Grid */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <h3 className="text-sm font-bold text-[#122B18]">
              Календарь за 28 дней
            </h3>
            <span className="text-[11px] text-[#5B7A62]">4 недели</span>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {stats.last28Days.map((day) => {
              const ratio = day.value / Math.max(1, habit.dailyGoal);
              let tone = 'bg-[#EDF7EF] text-[#5B7A62]';
              if (day.value > 0 && ratio < 0.5) {
                tone = 'bg-[#C4F0CB] text-[#1A4322]';
              } else if (ratio >= 0.5 && ratio < 1) {
                tone = 'bg-[#9AE3A7] text-[#13361A]';
              } else if (ratio >= 1) {
                tone = 'bg-[#63C776] text-[#0D2712] font-semibold';
              }

              return (
                <div
                  key={day.dateKey}
                  title={`${day.fullDateLabel}: ${formatUnit(day.value, habit.unit)}`}
                  className={`h-9 rounded-lg flex items-center justify-center font-mono text-xs tabular-nums ${tone}`}
                >
                  {day.dayNumber}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer metadata & delete action */}
        <div className="pt-3 border-t border-[#EDF7EF] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#5B7A62]">
            {habit.lastResetAt
              ? `Последнее обнуление: ${formatResetDate(habit.lastResetAt)}`
              : 'Счетчик еще не обнулялся'}
          </div>

          {!confirmDelete ? (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="min-h-[40px] px-3 inline-flex items-center gap-1.5 rounded-xl text-xs font-medium text-[#7A3530] hover:bg-[#FEF2F2] transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Удалить привычку</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="min-h-[40px] px-3 rounded-xl border border-[#CBE3D0] text-xs font-medium text-[#2A5234]"
              >
                Отмена
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete(habit.id);
                  setConfirmDelete(false);
                }}
                className="min-h-[40px] px-3 rounded-xl bg-[#FEE4E2] text-xs font-bold text-[#912018]"
              >
                Подтвердить удаление
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
