/**
 * LNutri — Persistência Local (LocalStorage) e Histórico de Evolução
 */

import { calculateMetabolicSnapshot, isProfileComplete } from './metabolic.js';

const STORAGE_KEY = 'lnutri_state_v2';

function formatISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayISO() {
  return formatISODate(new Date());
}

export function getDefaultState() {
  return {
    theme: 'light',
    profile: {
      name: '',
      sex: 'male',
      age: null,
      heightCm: null,
      weightKg: null,
      activity: 'moderate',
      goal: 'cut',
      weeklyLossKg: 0.5,
      proteinPerKg: 2.1,
      carbBias: 0.59,
      macroCycleIntensity: 'moderate',
      stepGoal: 9000,
    },
    selectedDayIndex: new Date().getDay(),
    todaySteps: 0,
    completedWorkouts: {},
    logs: [],
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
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
  const nextWeight = weightKg !== undefined ? weightKg : state.profile.weightKg;
  const updatedProfile = {
    ...state.profile,
    weightKg: nextWeight,
  };

  const cleanSteps = Math.max(0, Math.round(Number(steps) || 0));

  // Se o perfil ainda não está completo, apenas salva os passos do dia sem gerar registro biométrico incompleto
  if (!isProfileComplete(updatedProfile)) {
    return {
      ...state,
      profile: updatedProfile,
      todaySteps: cleanSteps,
    };
  }

  const snap = calculateMetabolicSnapshot(updatedProfile, cleanSteps, cycleType);
  const existingIdx = state.logs.findIndex((l) => l.date === today);

  const entry = {
    date: today,
    weightKg: Number(Number(updatedProfile.weightKg).toFixed(1)),
    steps: cleanSteps,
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
    todaySteps: cleanSteps,
    logs: nextLogs,
  };
}
