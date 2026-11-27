import { useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { Habit } from '../types/habit';

interface ResetConfirmModalProps {
  habit: Habit | null;
  selectedDateLabel: string;
  todayCount: number;
  onClose: () => void;
  onConfirmReset: (habitId: string, clearHistory: boolean) => void;
}

export function ResetConfirmModal({
  habit,
  selectedDateLabel,
  todayCount,
  onClose,
  onConfirmReset,
}: ResetConfirmModalProps) {
  const [clearHistory, setClearHistory] = useState(false);

  if (!habit) return null;

  const handleConfirm = () => {
    onConfirmReset(habit.id, clearHistory);
    setClearHistory(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0D2112]/45 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-dialog-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl bg-white border border-[#D5EBD9] shadow-xl p-5 pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1.5 bg-[#CBE3D0] rounded-full mx-auto mb-3" />

        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#FEF2F2] text-[#B42318] flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 id="reset-dialog-title" className="text-lg font-bold text-[#122B18]">
                Обнулить счетчик?
              </h2>
              <p className="text-sm text-[#4C6E54] mt-0.5 line-clamp-1">{habit.name}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#4C6E54] hover:bg-[#EDF7EF]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-4 text-sm text-[#2A4A32] leading-relaxed">
          Текущий счетчик привычки (<span className="font-mono font-bold tabular-nums">{habit.count}</span>) и отметки за выбранный день ({selectedDateLabel.toLowerCase()}:{' '}
          <span className="font-mono font-bold tabular-nums">{todayCount}</span>) будут сброшены до{' '}
          <span className="font-mono font-bold">0</span>.
        </p>

        <label className="mt-4 flex items-start gap-3 p-3.5 rounded-2xl bg-[#F5FBF6] border border-[#DCEEE0] cursor-pointer select-none">
          <input
            type="checkbox"
            checked={clearHistory}
            onChange={(e) => setClearHistory(e.target.checked)}
            className="mt-0.5 w-5 h-5 rounded border-[#9FD5AA] accent-[#4EB561] shrink-0"
          />
          <span className="text-xs sm:text-sm text-[#24472C] leading-snug">
            Также очистить всю историю за прошлые дни и обнулить серию
          </span>
        </label>

        <div className="mt-5 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[48px] px-4 rounded-xl border border-[#CBE3D0] bg-white hover:bg-[#F3FAF4] text-sm font-semibold text-[#2A5234] transition-colors"
          >
            Отмена
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#FEE4E2] hover:bg-[#FECDCA] active:scale-[0.98] text-sm font-bold text-[#912018] transition-all"
          >
            Обнулить до 0
          </button>
        </div>
      </div>
    </div>
  );
}
