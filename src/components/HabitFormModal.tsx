import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Habit } from '../types/habit';
import { HABIT_CATEGORIES, HABIT_TEMPLATES, HABIT_UNITS } from '../utils/habits';

interface HabitFormModalProps {
  isOpen: boolean;
  editingHabit: Habit | null;
  onClose: () => void;
  onSave: (data: {
    name: string;
    category: string;
    unit: string;
    dailyGoal: number;
  }) => void;
}

export function HabitFormModal({
  isOpen,
  editingHabit,
  onClose,
  onSave,
}: HabitFormModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>(HABIT_CATEGORIES[0]);
  const [unit, setUnit] = useState<string>(HABIT_UNITS[0]);
  const [dailyGoal, setDailyGoal] = useState<number>(1);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingHabit) {
      setName(editingHabit.name);
      setCategory(editingHabit.category);
      setUnit(editingHabit.unit);
      setDailyGoal(editingHabit.dailyGoal);
    } else {
      setName('');
      setCategory(HABIT_CATEGORIES[0]);
      setUnit(HABIT_UNITS[0]);
      setDailyGoal(1);
    }
    setError('');
  }, [isOpen, editingHabit]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Введите название привычки');
      return;
    }
    const safeGoal = Math.max(1, Math.min(999, Math.round(dailyGoal) || 1));
    onSave({
      name: trimmed,
      category,
      unit: unit.trim() || 'раз',
      dailyGoal: safeGoal,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0D2112]/45 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="habit-form-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl bg-white border border-[#D5EBD9] shadow-xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden w-10 h-1.5 bg-[#CBE3D0] rounded-full mx-auto mt-3" />

        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-[#EDF7EF]">
          <h2 id="habit-form-title" className="text-lg font-bold text-[#122B18]">
            {editingHabit ? 'Редактировать привычку' : 'Новая привычка'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#4C6E54] hover:bg-[#EDF7EF] transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {!editingHabit && (
            <div>
              <div className="text-xs font-medium text-[#4C6E54] mb-2">
                Быстрый выбор шаблона
              </div>
              <div className="flex flex-wrap gap-2">
                {HABIT_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.name}
                    type="button"
                    onClick={() => {
                      setName(tpl.name);
                      setCategory(tpl.category);
                      setUnit(tpl.unit);
                      setDailyGoal(tpl.dailyGoal);
                      setError('');
                    }}
                    className="min-h-[38px] px-3 py-1.5 rounded-xl border border-[#D5EBD9] bg-[#F5FBF6] hover:bg-[#E4F5E7] text-xs font-medium text-[#1D4627] transition-colors whitespace-nowrap"
                  >
                    {tpl.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label htmlFor="habit-name" className="block text-sm font-semibold text-[#183820] mb-1.5">
              Название привычки
            </label>
            <input
              id="habit-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="Например: Выпить стакан воды"
              maxLength={60}
              className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#CBE3D0] bg-[#FAFDFB] text-base text-[#122B18] placeholder:text-[#7E9C85] focus:outline-none focus:border-[#5DC970] focus:ring-2 focus:ring-[#8CE09A]/40"
            />
            {error && <p className="mt-1.5 text-xs font-medium text-[#B42318]">{error}</p>}
          </div>

          <div>
            <span className="block text-sm font-semibold text-[#183820] mb-1.5">Категория</span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {HABIT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[44px] px-3 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                    category === cat
                      ? 'bg-[#8CE09A] text-[#0E2914] font-semibold'
                      : 'bg-[#F3FAF4] text-[#2B5335] hover:bg-[#E4F4E7]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="habit-goal" className="block text-sm font-semibold text-[#183820] mb-1.5">
                Цель на день
              </label>
              <input
                id="habit-goal"
                type="number"
                min={1}
                max={999}
                value={dailyGoal}
                onChange={(e) => setDailyGoal(Math.max(1, Number(e.target.value) || 1))}
                className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl border border-[#CBE3D0] bg-[#FAFDFB] font-mono text-base text-[#122B18] tabular-nums focus:outline-none focus:border-[#5DC970] focus:ring-2 focus:ring-[#8CE09A]/40"
              />
            </div>

            <div>
              <label htmlFor="habit-unit" className="block text-sm font-semibold text-[#183820] mb-1.5">
                Единица измерения
              </label>
              <select
                id="habit-unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full min-h-[46px] px-3 py-2.5 rounded-xl border border-[#CBE3D0] bg-[#FAFDFB] text-base text-[#122B18] focus:outline-none focus:border-[#5DC970] focus:ring-2 focus:ring-[#8CE09A]/40"
              >
                {HABIT_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="pt-2 flex items-center gap-3 pb-safe">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 min-h-[48px] px-4 rounded-xl border border-[#CBE3D0] bg-white hover:bg-[#F3FAF4] text-sm font-semibold text-[#2A5234] transition-colors"
            >
              Отмена
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[48px] px-4 rounded-xl bg-[#8CE09A] hover:bg-[#7AD689] active:scale-[0.98] text-sm font-bold text-[#0E2914] transition-all"
            >
              {editingHabit ? 'Сохранить' : 'Добавить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
