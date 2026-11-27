import { useEffect, useMemo, useState } from 'react';
import { BarChart3, CheckCircle2, ListChecks, Plus, Sprout } from 'lucide-react';
import { HabitCard } from './components/HabitCard';
import { HabitFormModal } from './components/HabitFormModal';
import { HabitStatsPanel } from './components/HabitStatsPanel';
import { OfflineIndicator } from './components/OfflineIndicator';
import { OverviewStatsView } from './components/OverviewStatsView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { ResetConfirmModal } from './components/ResetConfirmModal';
import { AppTab, Habit } from './types/habit';
import {
  formatRussianDate,
  getRecentDateStrip,
  getTodayKey,
  HABIT_CATEGORIES,
  loadHabits,
  saveHabits,
} from './utils/habits';

export default function App() {
  const [habits, setHabits] = useState<Habit[]>(() => loadHabits());
  const [activeTab, setActiveTab] = useState<AppTab>('habits');
  const [selectedDateKey, setSelectedDateKey] = useState<string>(() => getTodayKey());
  const [selectedCategory, setSelectedCategory] = useState<string>('Все');
  const [selectedHabitId, setSelectedHabitId] = useState<string | null>(
    () => habits[0]?.id ?? null
  );
  const [mobileStatsOpen, setMobileStatsOpen] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [resetTargetHabit, setResetTargetHabit] = useState<Habit | null>(null);

  useEffect(() => {
    saveHabits(habits);
  }, [habits]);

  const dateStrip = useMemo(() => getRecentDateStrip(7), []);
  const selectedDateLabel = useMemo(
    () => formatRussianDate(selectedDateKey),
    [selectedDateKey]
  );

  const categories = useMemo(() => {
    const present = new Set(habits.map((h) => h.category));
    const ordered = HABIT_CATEGORIES.filter((c) => present.has(c));
    return ['Все', ...ordered];
  }, [habits]);

  const filteredHabits = useMemo(() => {
    if (selectedCategory === 'Все') return habits;
    return habits.filter((h) => h.category === selectedCategory);
  }, [habits, selectedCategory]);

  const selectedHabit = useMemo(() => {
    if (habits.length === 0) return null;
    return habits.find((h) => h.id === selectedHabitId) || habits[0];
  }, [habits, selectedHabitId]);

  const completedOnSelectedDay = useMemo(
    () =>
      habits.filter((h) => (h.history[selectedDateKey] || 0) >= h.dailyGoal).length,
    [habits, selectedDateKey]
  );

  const totalCounters = useMemo(
    () => habits.reduce((sum, h) => sum + h.count, 0),
    [habits]
  );

  const handleIncrement = (habitId: string, amount = 1) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== habitId) return h;
        const currentDayVal = h.history[selectedDateKey] || 0;
        return {
          ...h,
          count: h.count + amount,
          history: {
            ...h.history,
            [selectedDateKey]: currentDayVal + amount,
          },
        };
      })
    );
  };

  const handleDecrement = (habitId: string) => {
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== habitId) return h;
        const currentDayVal = h.history[selectedDateKey] || 0;
        const nextDayVal = Math.max(0, currentDayVal - 1);
        const nextCount = currentDayVal > 0 ? Math.max(0, h.count - 1) : Math.max(0, h.count - 1);
        const nextHistory = { ...h.history };
        if (nextDayVal === 0) {
          delete nextHistory[selectedDateKey];
        } else {
          nextHistory[selectedDateKey] = nextDayVal;
        }
        return {
          ...h,
          count: nextCount,
          history: nextHistory,
        };
      })
    );
  };

  const handleConfirmReset = (habitId: string, clearHistory: boolean) => {
    const nowIso = new Date().toISOString();
    setHabits((prev) =>
      prev.map((h) => {
        if (h.id !== habitId) return h;
        if (clearHistory) {
          return {
            ...h,
            count: 0,
            history: {},
            lastResetAt: nowIso,
          };
        }
        const nextHistory = { ...h.history };
        delete nextHistory[selectedDateKey];
        return {
          ...h,
          count: 0,
          history: nextHistory,
          lastResetAt: nowIso,
        };
      })
    );
  };

  const handleSaveHabit = (data: {
    name: string;
    category: string;
    unit: string;
    dailyGoal: number;
  }) => {
    if (editingHabit) {
      setHabits((prev) =>
        prev.map((h) =>
          h.id === editingHabit.id
            ? {
                ...h,
                name: data.name,
                category: data.category,
                unit: data.unit,
                dailyGoal: data.dailyGoal,
              }
            : h
        )
      );
      setEditingHabit(null);
      return;
    }

    const newHabit: Habit = {
      id: `habit-${Date.now()}`,
      name: data.name,
      category: data.category,
      unit: data.unit,
      dailyGoal: data.dailyGoal,
      count: 0,
      history: {},
      createdAt: new Date().toISOString(),
    };

    setHabits((prev) => [newHabit, ...prev]);
    setSelectedHabitId(newHabit.id);
    setActiveTab('habits');
  };

  const handleDeleteHabit = (habitId: string) => {
    setHabits((prev) => {
      const updated = prev.filter((h) => h.id !== habitId);
      if (selectedHabitId === habitId) {
        setSelectedHabitId(updated.length > 0 ? updated[0].id : null);
      }
      return updated;
    });
    setMobileStatsOpen(false);
  };

  const handleSelectHabit = (habit: Habit) => {
    setSelectedHabitId(habit.id);
    setMobileStatsOpen(true);
  };

  return (
    <div className="min-h-screen bg-[#F4FAF5] text-[#142E1B] pb-24 lg:pb-12">
      {/* Top Bar: 3 clean zones */}
      <header className="bg-white/95 border-b border-[#DCEEE0] lg:sticky lg:top-0 lg:z-30 lg:backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('habits');
            }}
            className="inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight text-[#122B18] whitespace-nowrap shrink-0"
          >
            <span className="w-8 h-8 rounded-xl bg-[#8CE09A] text-[#0E2914] flex items-center justify-center">
              <Sprout className="w-5 h-5" aria-hidden="true" />
            </span>
            <span>Росток</span>
          </a>

          <nav
            aria-label="Основная навигация"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => setActiveTab('habits')}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'habits'
                  ? 'border-[#59C26D] text-[#122B18] font-semibold'
                  : 'border-transparent text-[#4C6E54] hover:text-[#122B18]'
              }`}
            >
              Привычки
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('stats')}
              className={`py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'stats'
                  ? 'border-[#59C26D] text-[#122B18] font-semibold'
                  : 'border-transparent text-[#4C6E54] hover:text-[#122B18]'
              }`}
            >
              Статистика
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditingHabit(null);
                setFormOpen(true);
              }}
              className="min-h-[42px] px-4 inline-flex items-center gap-1.5 rounded-xl bg-[#8CE09A] hover:bg-[#7AD689] active:scale-[0.98] text-sm font-bold text-[#0E2914] transition-all whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
              <span>Добавить привычку</span>
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
        {/* Page Heading + Summary Strip */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
          <div>
            <p className="text-xs sm:text-sm font-medium text-[#4C6E54]">
              {selectedDateLabel}
            </p>
            <h1 className="mt-0.5 text-2xl sm:text-3xl font-bold text-[#122B18] tracking-tight text-balance">
              {activeTab === 'habits' ? 'Трекер привычек' : 'Общая статистика'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <div>
              <span className="text-[#4C6E54]">Выполнено: </span>
              <strong className="font-mono text-[#122B18] tabular-nums">
                {completedOnSelectedDay} из {habits.length}
              </strong>
            </div>
            <span className="text-[#CBE3D0]" aria-hidden="true">
              |
            </span>
            <div>
              <span className="text-[#4C6E54]">Всего отметок: </span>
              <strong className="font-mono text-[#122B18] tabular-nums">
                {totalCounters}
              </strong>
            </div>
            <PWAInstallButton />
          </div>
        </section>

        {activeTab === 'habits' ? (
          <>
            {/* Horizontal 7-Day Date Scroller & Category Filter */}
            <section className="mb-6 space-y-3">
              <div
                className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
                role="group"
                aria-label="Выбор даты"
              >
                {dateStrip.map((day) => {
                  const isActive = day.dateKey === selectedDateKey;
                  const isToday = day.dateKey === getTodayKey();
                  return (
                    <button
                      key={day.dateKey}
                      type="button"
                      onClick={() => setSelectedDateKey(day.dateKey)}
                      className={`min-h-[52px] min-w-[54px] flex-1 sm:flex-initial sm:min-w-[68px] px-2.5 py-2 rounded-2xl flex flex-col items-center justify-center transition-colors shrink-0 ${
                        isActive
                          ? 'bg-[#8CE09A] text-[#0E2914] font-bold shadow-xs'
                          : 'bg-white border border-[#D5EBD9] text-[#2A5234] hover:bg-[#EAF6EC]'
                      }`}
                    >
                      <span className="text-[11px] opacity-80">
                        {isToday ? 'Сег.' : day.shortWeekday}
                      </span>
                      <span className="font-mono text-sm font-semibold tabular-nums mt-0.5">
                        {day.dayNumber}
                      </span>
                    </button>
                  );
                })}
              </div>

              {categories.length > 2 && (
                <div
                  className="flex items-center gap-1.5 overflow-x-auto pb-1"
                  role="tablist"
                  aria-label="Фильтр по категориям"
                >
                  {categories.map((cat) => {
                    const active = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedCategory(cat)}
                        className={`min-h-[40px] px-3.5 rounded-xl text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                          active
                            ? 'bg-[#1D4D2B] text-white'
                            : 'bg-white border border-[#D5EBD9] text-[#2B5335] hover:bg-[#EAF6EC]'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Main 2-Column Workspace (Desktop) / Single Column Feed (Mobile) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-3.5">
                {filteredHabits.length === 0 ? (
                  <div className="bg-white rounded-3xl border border-[#D5EBD9] p-8 text-center">
                    <CheckCircle2
                      className="w-10 h-10 text-[#63C776] mx-auto"
                      aria-hidden="true"
                    />
                    <h2 className="mt-3 text-lg font-bold text-[#122B18]">
                      Привычек пока нет
                    </h2>
                    <p className="mt-1 text-sm text-[#4C6E54]">
                      Создайте первую привычку, чтобы начать вести счетчик и статистику.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingHabit(null);
                        setFormOpen(true);
                      }}
                      className="mt-4 min-h-[46px] px-5 inline-flex items-center gap-2 rounded-xl bg-[#8CE09A] hover:bg-[#7AD689] text-sm font-bold text-[#0E2914] transition-colors"
                    >
                      <Plus className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                      <span>Добавить привычку</span>
                    </button>
                  </div>
                ) : (
                  filteredHabits.map((habit) => (
                    <HabitCard
                      key={habit.id}
                      habit={habit}
                      selectedDateKey={selectedDateKey}
                      isSelected={selectedHabit?.id === habit.id}
                      onSelect={handleSelectHabit}
                      onIncrement={handleIncrement}
                      onDecrement={handleDecrement}
                      onRequestReset={(h) => setResetTargetHabit(h)}
                    />
                  ))
                )}
              </div>

              {/* Desktop Sticky Per-Habit Statistics Panel */}
              <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-22">
                {selectedHabit ? (
                  <HabitStatsPanel
                    habit={selectedHabit}
                    selectedDateKey={selectedDateKey}
                    selectedDateLabel={selectedDateLabel}
                    onIncrement={handleIncrement}
                    onDecrement={handleDecrement}
                    onRequestReset={(h) => setResetTargetHabit(h)}
                    onEdit={(h) => {
                      setEditingHabit(h);
                      setFormOpen(true);
                    }}
                    onDelete={handleDeleteHabit}
                  />
                ) : (
                  <div className="bg-white rounded-3xl border border-[#D5EBD9] p-8 text-center text-sm text-[#4C6E54]">
                    Выберите привычку слева, чтобы посмотреть подробную статистику.
                  </div>
                )}
              </aside>
            </div>
          </>
        ) : (
          <OverviewStatsView
            habits={habits}
            onSelectHabit={(habit) => {
              setSelectedHabitId(habit.id);
              setActiveTab('habits');
              setMobileStatsOpen(true);
            }}
            onRequestReset={(h) => setResetTargetHabit(h)}
          />
        )}
      </main>

      {/* Mobile Bottom Sheet for Per-Habit Statistics */}
      {mobileStatsOpen && selectedHabit && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex items-end bg-[#0D2112]/45 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Статистика привычки ${selectedHabit.name}`}
          onClick={() => setMobileStatsOpen(false)}
        >
          <div
            className="w-full max-h-[90vh] overflow-y-auto rounded-t-3xl bg-[#F4FAF5] pt-2 pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-[#B7D8BE] rounded-full mx-auto mb-2" />
            <div className="px-3 pb-4">
              <HabitStatsPanel
                habit={selectedHabit}
                selectedDateKey={selectedDateKey}
                selectedDateLabel={selectedDateLabel}
                isMobileSheet
                onCloseMobile={() => setMobileStatsOpen(false)}
                onIncrement={handleIncrement}
                onDecrement={handleDecrement}
                onRequestReset={(h) => setResetTargetHabit(h)}
                onEdit={(h) => {
                  setEditingHabit(h);
                  setFormOpen(true);
                }}
                onDelete={handleDeleteHabit}
              />
            </div>
          </div>
        </div>
      )}

      {/* Mobile Fixed Thumb-Zone Bottom Navigation Bar */}
      <nav
        aria-label="Нижняя навигация"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#D5EBD9] pb-safe"
      >
        <div className="grid grid-cols-3 h-15 items-center max-w-md mx-auto">
          <button
            type="button"
            onClick={() => {
              setActiveTab('habits');
              setMobileStatsOpen(false);
            }}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTab === 'habits'
                ? 'text-[#174A23] font-semibold'
                : 'text-[#5B7A62]'
            }`}
          >
            <ListChecks className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] leading-none">Привычки</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('stats');
              setMobileStatsOpen(false);
            }}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
              activeTab === 'stats'
                ? 'text-[#174A23] font-semibold'
                : 'text-[#5B7A62]'
            }`}
          >
            <BarChart3 className="w-5 h-5" aria-hidden="true" />
            <span className="text-[11px] leading-none">Статистика</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingHabit(null);
              setFormOpen(true);
            }}
            className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 text-[#174A23] font-semibold"
          >
            <span className="w-7 h-7 rounded-xl bg-[#8CE09A] text-[#0E2914] flex items-center justify-center">
              <Plus className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
            </span>
            <span className="text-[11px] leading-none">Добавить</span>
          </button>
        </div>
      </nav>

      {/* Add / Edit Habit Modal */}
      <HabitFormModal
        isOpen={formOpen}
        editingHabit={editingHabit}
        onClose={() => {
          setFormOpen(false);
          setEditingHabit(null);
        }}
        onSave={handleSaveHabit}
      />

      {/* Counter Reset Confirmation Modal */}
      <ResetConfirmModal
        habit={resetTargetHabit}
        selectedDateLabel={selectedDateLabel}
        todayCount={
          resetTargetHabit ? resetTargetHabit.history[selectedDateKey] || 0 : 0
        }
        onClose={() => setResetTargetHabit(null)}
        onConfirmReset={handleConfirmReset}
      />

      {/* Offline Connectivity Notice */}
      <OfflineIndicator />
    </div>
  );
}
