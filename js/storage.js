/**
 * PULSO FIT — Persistência Local (LocalStorage) e Histórico de Evolução
 */

import { calculateMetabolicSnapshot } from './metabolic.js';

const STORAGE_KEY = 'lnutri_state_v1';
const LEGACY_STORAGE_KEY = 'pulso_fit_state_v1';

function formatISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayISO() {
  return formatISODate(new Date());
}

function createInitialLogs(profile) {
  const logs = [];
  const today = new Date();
  const baseWeight = profile.weightKg;

  // 10 dias iniciais realistas para visualização imediata da evolução nos gráficos
  const sampleOffsets = [
    { daysAgo: 9, weightDelta: 1.2, steps: 6400, cycle: 'high' },
    { daysAgo: 8, weightDelta: 1.1, steps: 7200, cycle: 'moderate' },
    { daysAgo: 7, weightDelta: 0.9, steps: 5100, cycle: 'low' },
    { daysAgo: 6, weightDelta: 0.9, steps: 8900, cycle: 'high' },
    { daysAgo: 5, weightDelta: 0.7, steps: 9600, cycle: 'moderate' },
    { daysAgo: 4, weightDelta: 0.6, steps: 7800, cycle: 'moderate' },
    { daysAgo: 3, weightDelta: 0.4, steps: 4800, cycle: 'low' },
    { daysAgo: 2, weightDelta: 0.3, steps: 10400, cycle: 'high' },
    { daysAgo: 1, weightDelta: 0.1, steps: 8600, cycle: 'moderate' },
    { daysAgo: 0, weightDelta: 0.0, steps: 8200, cycle: 'moderate' },
  ];

  for (const item of sampleOffsets) {
    const d = new Date(today);
    d.setDate(today.getDate() - item.daysAgo);
    const w = Number((baseWeight + item.weightDelta).toFixed(1));
    const snap = calculateMetabolicSnapshot({ ...profile, weightKg: w }, item.steps, item.cycle);
    logs.push({
      date: formatISODate(d),
      weightKg: w,
      steps: item.steps,
      tmb: snap.tmb,
      get: snap.get,
      targetCalories: snap.targetCalories,
      cycleType: item.cycle,
      workoutDone: item.daysAgo > 0,
    });
  }

  return logs;
}

export function getDefaultState() {
  const defaultProfile = {
    name: 'Você',
    sex: 'male',
    age: 29,
    heightCm: 176,
    weightKg: 78.5,
    activity: 'moderate',
    goal: 'cut',
    weeklyLossKg: 0.5,
    proteinPerKg: 2.1,
    carbBias: 0.59,
    macroCycleIntensity: 'moderate',
    stepGoal: 9000,
  };

  return {
    theme: 'light',
    profile: defaultProfile,
    selectedDayIndex: new Date().getDay(),
    completedWorkouts: {},
    logs: createInitialLogs(defaultProfile),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) {
      const fresh = getDefaultState();
      saveState(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.profile || !Array.isArray(parsed.logs)) {
      return getDefaultState();
    }
    return parsed;
  } catch {
    return getDefaultState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignora caso armazenamento esteja indisponível
  }
}

export function upsertTodayLog(state, { weightKg, steps, cycleType, workoutDone }) {
  const today = getTodayISO();
  const updatedProfile = {
    ...state.profile,
    weightKg: weightKg ?? state.profile.weightKg,
  };

  const snap = calculateMetabolicSnapshot(updatedProfile, steps, cycleType);
  const existingIdx = state.logs.findIndex((l) => l.date === today);

  const entry = {
    date: today,
    weightKg: Number(updatedProfile.weightKg.toFixed(1)),
    steps: Math.max(0, Math.round(steps)),
    tmb: snap.tmb,
    get: snap.get,
    targetCalories: snap.targetCalories,
    cycleType,
    workoutDone:
      typeof workoutDone === 'boolean'
        ? workoutDone
        : existingIdx >= 0
          ? state.logs[existingIdx].workoutDone
          : false,
  };

  const nextLogs = [...state.logs];
  if (existingIdx >= 0) {
    nextLogs[existingIdx] = entry;
  } else {
    nextLogs.push(entry);
    nextLogs.sort((a, b) => a.date.localeCompare(b.date));
  }

  return {
    ...state,
    profile: updatedProfile,
    logs: nextLogs,
  };
}
