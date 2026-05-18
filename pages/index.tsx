import Head from 'next/head';
import { useState } from 'react';
import { ymove } from '../lib/ymove';
import type { Food, FoodLogResult } from 'ymove-exercise-api';

interface MealEntry {
  name: string;
  grams: number;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

const KCAL_TARGET = 2200;
const PROTEIN_TARGET = 150;
const FAT_TARGET = 70;
const CARBS_TARGET = 250;

export default function Home() {
  const [meal, setMeal] = useState<MealEntry[]>([]);
  const [describing, setDescribing] = useState(false);
  const [searching, setSearching] = useState(false);
  const [text, setText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Food[]>([]);
  const [error, setError] = useState<string | null>(null);

  const totals = meal.reduce(
    (acc, m) => ({
      kcal: acc.kcal + m.calories,
      protein: acc.protein + m.protein,
      fat: acc.fat + m.fat,
      carbs: acc.carbs + m.carbs,
    }),
    { kcal: 0, protein: 0, fat: 0, carbs: 0 },
  );

  async function describe() {
    if (!text.trim()) return;
    setError(null);
    setDescribing(true);
    try {
      const result: FoodLogResult = await fetch('/api/log-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      }).then((r) => r.json());

      const items = result.items.map((it) => ({
        name: it.name,
        grams: it.estimatedGrams,
        calories: it.nutrition?.calories ?? 0,
        protein: it.nutrition?.protein ?? 0,
        fat: it.nutrition?.fat ?? 0,
        carbs: it.nutrition?.carbs ?? 0,
      }));
      setMeal((m) => [...m, ...items]);
      setText('');
    } catch (e: any) {
      setError(e?.message ?? 'Failed to parse meal description');
    } finally {
      setDescribing(false);
    }
  }

  async function search() {
    if (!searchQuery.trim()) return;
    setError(null);
    setSearching(true);
    try {
      const result = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}`).then((r) => r.json());
      setSearchResults(result.data ?? []);
    } catch (e: any) {
      setError(e?.message ?? 'Search failed');
    } finally {
      setSearching(false);
    }
  }

  function addFood(food: Food, grams = food.servingSize) {
    const ratio = grams / food.servingSize;
    setMeal((m) => [
      ...m,
      {
        name: food.displayName,
        grams,
        calories: food.calories * ratio,
        protein: food.protein * ratio,
        fat: food.fat * ratio,
        carbs: food.carbs * ratio,
      },
    ]);
    setSearchResults([]);
    setSearchQuery('');
  }

  return (
    <>
      <Head>
        <title>Nutrition Tracker · ymove example</title>
        <meta name="description" content="Log meals with AI text-parse + food search on the ymove API." />
      </Head>

      <main className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-amber-50 text-ink-950">
        <div className="mx-auto max-w-2xl px-4 pt-10 pb-20">
          <header className="text-center mb-8">
            <p className="text-xs text-ink-400 tracking-widest uppercase">ymove example</p>
            <h1 className="mt-1 text-3xl font-semibold">Nutrition Tracker</h1>
          </header>

          {/* Calorie ring + macro row — Lifesum/Bevel pattern */}
          <CalorieRing kcal={totals.kcal} target={KCAL_TARGET} />

          <div className="grid grid-cols-3 gap-3 mt-6 text-center">
            <MacroBar label="Protein" value={totals.protein} target={PROTEIN_TARGET} color="emerald" />
            <MacroBar label="Fat" value={totals.fat} target={FAT_TARGET} color="amber" />
            <MacroBar label="Carbs" value={totals.carbs} target={CARBS_TARGET} color="sky" />
          </div>

          {/* Three input methods — Bevel pattern */}
          <section className="mt-10">
            <h2 className="text-xs uppercase tracking-widest text-ink-400 mb-3">Add food</h2>
            <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
              <label className="text-sm font-medium block mb-2">Describe a meal (AI)</label>
              <div className="flex gap-2">
                <input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="grilled chicken with rice and broccoli"
                  className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  onKeyDown={(e) => e.key === 'Enter' && describe()}
                />
                <button
                  onClick={describe}
                  disabled={describing}
                  className="rounded-lg bg-ink-950 text-white px-4 py-2 text-sm font-medium disabled:opacity-50"
                >
                  {describing ? '…' : 'Parse'}
                </button>
              </div>

              <hr className="my-4 border-gray-100" />

              <label className="text-sm font-medium block mb-2">Search food database</label>
              <div className="flex gap-2">
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="oats, chicken breast, banana…"
                  className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  onKeyDown={(e) => e.key === 'Enter' && search()}
                />
                <button
                  onClick={search}
                  disabled={searching}
                  className="rounded-lg bg-gray-100 text-ink-950 px-4 py-2 text-sm font-medium disabled:opacity-50"
                >
                  {searching ? '…' : 'Search'}
                </button>
              </div>

              {searchResults.length > 0 && (
                <ul className="mt-3 divide-y divide-gray-100 max-h-64 overflow-y-auto">
                  {searchResults.map((f) => (
                    <li key={f.id} className="flex justify-between items-center py-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{f.displayName}</p>
                        <p className="text-xs text-ink-400 tabular-nums">
                          {Math.round(f.calories)} kcal / {f.servingSize}g serving
                        </p>
                      </div>
                      <button
                        onClick={() => addFood(f)}
                        className="text-xs bg-ink-950 text-white px-3 py-1.5 rounded-full ml-3"
                      >
                        Add
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          {error && (
            <p className="mt-4 rounded-lg bg-red-50 text-red-800 p-3 text-sm">{error}</p>
          )}

          {meal.length > 0 && (
            <section className="mt-10">
              <h2 className="text-xs uppercase tracking-widest text-ink-400 mb-3">Today's meal</h2>
              <ul className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-100 shadow-sm overflow-hidden">
                {meal.map((m, i) => (
                  <li key={i} className="flex justify-between items-center px-4 py-3">
                    <div>
                      <p className="text-sm font-medium">{m.name}</p>
                      <p className="text-xs text-ink-400 tabular-nums">
                        {Math.round(m.grams)}g · {Math.round(m.calories)} kcal
                      </p>
                    </div>
                    <button
                      onClick={() => setMeal((arr) => arr.filter((_, j) => j !== i))}
                      className="text-xs text-ink-400 hover:text-red-600"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </main>
    </>
  );
}

function CalorieRing({ kcal, target }: { kcal: number; target: number }) {
  const pct = Math.min(100, Math.round((kcal / target) * 100));
  const remaining = Math.max(0, target - Math.round(kcal));
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center">
      <svg width="200" height="200" viewBox="0 0 200 200" className="rotate-[-90deg]">
        <circle cx="100" cy="100" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="10" />
        <circle
          cx="100"
          cy="100"
          r={radius}
          fill="none"
          stroke="#10b981"
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <p className="text-4xl font-semibold tabular-nums">{remaining}</p>
        <p className="text-xs uppercase tracking-widest text-ink-400 mt-1">kcal left</p>
        <p className="text-xs text-ink-400 mt-2 tabular-nums">{Math.round(kcal)} / {target}</p>
      </div>
    </div>
  );
}

function MacroBar({ label, value, target, color }: { label: string; value: number; target: number; color: 'emerald' | 'amber' | 'sky' }) {
  const pct = Math.min(100, Math.round((value / target) * 100));
  const barColor = { emerald: 'bg-emerald-500', amber: 'bg-amber-500', sky: 'bg-sky-500' }[color];

  return (
    <div>
      <p className="text-xs text-ink-400">{label}</p>
      <p className="text-lg font-semibold tabular-nums">
        {Math.round(value)}<span className="text-ink-400 text-sm">/{target}g</span>
      </p>
      <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden mt-1">
        <div className={`h-full ${barColor}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
