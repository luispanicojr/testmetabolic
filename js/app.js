/**
 * PULSO FIT — Controlador Principal da Aplicação (PWA)
 */

import {
  ACTIVITY_PROFILES,
  GOALS,
  WEEKLY_CYCLE_TEMPLATE,
  WORKOUT_LIBRARY,
  calculateMetabolicSnapshot,
  generateDietPlan,
} from './metabolic.js';
import {
  getDefaultState,
  getTodayISO,
  loadState,
  saveState,
  upsertTodayLog,
} from './storage.js';
import {
  renderMetabolicChart,
  renderStepsChart,
  renderWeightChart,
} from './charts.js';

let state = loadState();
let activeTab = 'home';
let deferredInstallPrompt = null;

const mainFeed = document.getElementById('main-feed');
const storiesStrip = document.getElementById('stories-strip');
const toastEl = document.getElementById('toast');
const themeToggleBtn = document.getElementById('theme-toggle');
const installBtn = document.getElementById('install-btn');
const metaThemeColor = document.getElementById('meta-theme-color');

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add('visible');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toastEl.classList.remove('visible');
  }, 2400);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  metaThemeColor.setAttribute('content', theme === 'dark' ? '#0B0B0E' : '#FAFAFA');
}

function getTodayLog() {
  const today = getTodayISO();
  return (
    state.logs.find((l) => l.date === today) || {
      date: today,
      weightKg: state.profile.weightKg,
      steps: state.todaySteps ?? 0,
      cycleType: WEEKLY_CYCLE_TEMPLATE[new Date().getDay()].type,
      workoutDone: false,
    }
  );
}

function getSelectedCycleDay() {
  return WEEKLY_CYCLE_TEMPLATE[state.selectedDayIndex] || WEEKLY_CYCLE_TEMPLATE[1];
}

function buildReportText() {
  const p = state.profile;
  const todayLog = getTodayLog();
  const selectedDay = getSelectedCycleDay();
  const snap = calculateMetabolicSnapshot(p, todayLog.steps, selectedDay.type);
  const diet = generateDietPlan(snap);
  const workout = WORKOUT_LIBRARY[selectedDay.workoutId];
  const today = getTodayISO();

  const lines = [
    '====================================================',
    'LNutri — RELATORIO COMPLETO',
    `Gerado em: ${new Date().toLocaleString('pt-BR')}`,
    '====================================================',
    '',
    '1. PERFIL E MEDIDAS',
    `Sexo: ${p.sex === 'female' ? 'Feminino' : 'Masculino'}`,
    `Idade: ${p.age ?? 'Nao informado'} anos`,
    `Altura: ${p.heightCm ?? 'Nao informado'} cm`,
    `Peso Atual: ${p.weightKg ?? 'Nao informado'} kg`,
    `Perfil de Atividade: ${snap.activityLabel}`,
    `Objetivo: ${snap.goalLabel}`,
    ...(p.goal === 'cut'
      ? [`Meta de Perda Semanal: ${snap.weeklyLossKg} kg/semana (-${snap.dailyDeficitKcal} kcal/dia)`]
      : []),
    `Meta de Passos Diarios: ${p.stepGoal ?? 9000}`,
    '',
    `2. CALCULOS METABOLICOS (${selectedDay.dayName} - ${selectedDay.label})`,
  ];

  if (snap.isConfigured) {
    lines.push(
      `TMB (Taxa Metabolica Basal): ${snap.tmb} kcal`,
      `GET Base (Perfil): ${snap.baseGet} kcal`,
      `Passos Hoje: ${todayLog.steps} (+${snap.stepsKcal} kcal)`,
      `GET Total Hoje: ${snap.get} kcal`,
      `Meta Calorica do Dia: ${snap.targetCalories} kcal`,
      `Hidratacao Recomendada: ${snap.waterLiters} L`,
      '',
      '3. MACRONUTRIENTES E CICLO DE CARBOIDRATOS',
      `Proteina (${snap.proteinPerKg.toFixed(1)} g/kg): ${snap.macros.protein}g`,
      `Carboidratos: ${snap.macros.carbs}g`,
      `Gorduras: ${snap.macros.fats}g`,
      `Balanco Carbo/Gordura: ${Math.round(snap.carbBias * 100)}% / ${100 - Math.round(snap.carbBias * 100)}%`,
      `Intensidade do Ciclo: ${p.macroCycleIntensity || 'moderate'}`,
      '',
      '4. DIETA DO DIA',
      diet.summary,
      ...diet.meals.map((m) => `- ${m.time} ${m.name} (${m.macros}): ${m.foods}`)
    );
  } else {
    lines.push('Perfil ainda nao preenchido completamente para calculo de TMB, GET e dieta.');
  }

  lines.push(
    '',
    `5. TREINO SUGERIDO (${selectedDay.dayName})`,
    `${workout.title} (${workout.duration} - ${workout.intensity})`,
    `Foco: ${workout.focus}`,
    ...workout.exercises.map((ex, idx) => {
      const done = Boolean(state.completedWorkouts[`${today}_${workout.id}_ex_${idx}`]);
      return `- [${done ? 'x' : ' '}] ${ex.name}: ${ex.sets} (Descanso: ${ex.rest})`;
    }),
    '',
    '6. HISTORICO DE EVOLUCAO',
    ...(state.logs.length > 0
      ? state.logs.map(
          (l) =>
            `${l.date} | Peso: ${l.weightKg} kg | Passos: ${l.steps} | TMB: ${l.tmb} kcal | GET: ${l.get} kcal | Meta: ${l.targetCalories} kcal | Ciclo: ${l.cycleType}`
        )
      : ['Nenhum registro salvo no historico ate o momento.']),
    ''
  );

  return lines.join('\n');
}

function downloadReportTxt() {
  const content = buildReportText();
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `lnutri-relatorio-${getTodayISO()}.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Relatório .txt gerado com sucesso!');
}

function updateStepsAndRecalculate(nextSteps) {
  const cleanSteps = Math.max(0, Math.min(50000, Number(nextSteps) || 0));
  const selectedDay = getSelectedCycleDay();
  state = upsertTodayLog(state, {
    weightKg: state.profile.weightKg,
    steps: cleanSteps,
    cycleType: selectedDay.type,
  });
  saveState(state);
  render();
}

function renderStories() {
  const todayDayIndex = new Date().getDay();
  storiesStrip.innerHTML = WEEKLY_CYCLE_TEMPLATE.map((day) => {
    const isActive = day.dayIndex === state.selectedDayIndex;
    const isToday = day.dayIndex === todayDayIndex;
    const shortType = day.type === 'high' ? 'ALT' : day.type === 'moderate' ? 'MÉD' : 'BAX';
    return `
      <button class="story-item ${isActive ? 'active' : ''}" data-day="${day.dayIndex}" data-cycle="${day.type}" type="button">
        <div class="story-ring">
          <div class="story-avatar">
            <span class="story-day">${day.dayName}</span>
            <span class="story-tag">${shortType}</span>
          </div>
        </div>
        <span class="story-label">${isToday ? 'Hoje' : day.label}</span>
      </button>
    `;
  }).join('');

  storiesStrip.querySelectorAll('.story-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedDayIndex = Number(btn.dataset.day);
      saveState(state);
      render();
    });
  });
}

function renderHomeTab(snap, todayLog, selectedDay) {
  const stepGoal = state.profile.stepGoal || 9000;
  const stepPct = Math.min(100, Math.round((todayLog.steps / stepGoal) * 100));
  const workout = WORKOUT_LIBRARY[selectedDay.workoutId];
  const workoutDoneKey = `${getTodayISO()}_${selectedDay.workoutId}`;
  const isWorkoutDone = Boolean(state.completedWorkouts[workoutDoneKey]);

  const maxMacro = Math.max(snap.macros.protein, snap.macros.carbs, snap.macros.fats, 1);

  mainFeed.innerHTML = `
    <div id="metabolic-sentinel" class="sticky-sentinel" aria-hidden="true"></div>
    <!-- Card 1: TMB & GET Hero (Fica fixo no topo ao scrollar) -->
    <section id="metabolic-sticky-card" class="card metabolic-sticky-card">
      <div class="card-header">
        <div class="card-title-group">
          <span class="card-eyebrow">Metabolismo · ${selectedDay.dayName}</span>
          <h1 class="card-title">TMB & Gasto Total (GET)</h1>
        </div>
        <span class="pill-badge ${selectedDay.type}">${selectedDay.badge}</span>
      </div>

      <div class="kpi-grid">
        <div class="kpi-box">
          <span class="kpi-label">TMB (Basal)</span>
          <div>
            <span class="kpi-value">${snap.isConfigured ? snap.tmb : '--'}</span>
            <span class="kpi-unit">kcal</span>
          </div>
          <span class="kpi-sub">${snap.isConfigured ? 'Energia em repouso absoluto' : 'Preencha seu perfil'}</span>
        </div>

        <div class="kpi-box">
          <span class="kpi-label">GET (Total Hoje)</span>
          <div>
            <span class="kpi-value">${snap.isConfigured ? snap.get : '--'}</span>
            <span class="kpi-unit">kcal</span>
          </div>
          <span class="kpi-sub">
            ${snap.isConfigured ? `Base ${snap.baseGet} + <span class="kpi-highlight">+${snap.stepsKcal} passos</span>` : 'Aguardando medidas'}
          </span>
        </div>
      </div>
    </section>

    ${
      !snap.isConfigured
        ? `
    <section class="card">
      <div class="card-header">
        <div class="card-title-group">
          <span class="card-eyebrow">Comece do zero</span>
          <h2 class="card-title">Configure suas medidas</h2>
        </div>
      </div>
      <p class="list-row-sub" style="margin: 0 0 14px 0;">
        Informe sua idade, altura, peso e objetivo na aba Perfil para liberar o cálculo de TMB, GET, dieta e ciclo de carboidratos.
      </p>
      <button id="go-profile-btn" class="btn-primary" type="button">Preencher Perfil Agora</button>
    </section>
    `
        : ''
    }

    <!-- Card 2: Passos Diários (NEAT Dinâmico) -->
    <section class="card">
      <div class="card-header">
        <div class="card-title-group">
          <span class="card-eyebrow">NEAT · Influencia GET e Macros</span>
          <h2 class="card-title">Passos Diários</h2>
        </div>
        <span class="pill-badge">${stepPct}% da meta</span>
      </div>

      <div class="steps-row">
        <div>
          <span class="steps-number">${todayLog.steps.toLocaleString('pt-BR')}</span>
          <span class="kpi-unit">/ ${stepGoal.toLocaleString('pt-BR')}</span>
        </div>
        <div class="steps-input-wrap">
          <input id="steps-number-input" class="steps-input" type="number" min="0" max="50000" step="100" value="${todayLog.steps}" aria-label="Quantidade de passos diários" />
        </div>
      </div>

      <div class="progress-track">
        <div class="progress-fill" style="width: ${stepPct}%"></div>
      </div>

      <input id="steps-slider" class="range-slider" type="range" min="0" max="20000" step="250" value="${Math.min(20000, todayLog.steps)}" aria-label="Ajustar passos" />

      <div class="chip-actions">
        <button class="chip-btn" data-add-steps="1000" type="button">+1.000 passos</button>
        <button class="chip-btn" data-add-steps="2500" type="button">+2.500 passos</button>
        <button class="chip-btn" data-set-steps="10000" type="button">Meta 10k</button>
        <button class="chip-btn" data-set-steps="0" type="button">Zerar</button>
      </div>
    </section>

    <!-- Card 3: Meta Calórica & Ciclo de Carboidratos -->
    <section class="card">
      <div class="card-header">
        <div class="card-title-group">
          <span class="card-eyebrow">${snap.goalLabel}${snap.weeklyLossKg > 0 ? ` · -${snap.weeklyLossKg.toFixed(2).replace(/\.00$/, '')} kg/sem (-${snap.dailyDeficitKcal} kcal/dia)` : ` · ${snap.activityLabel}`}</span>
          <h2 class="card-title">Meta: ${snap.targetCalories} kcal</h2>
        </div>
        <span class="pill-badge">${snap.waterLiters}L água</span>
      </div>

      <div class="macro-bars">
        <div class="macro-item">
          <div class="macro-meta">
            <span class="macro-name">Carboidratos (${selectedDay.label})</span>
            <span class="macro-grams">${snap.macros.carbs}g</span>
          </div>
          <div class="macro-track">
            <div class="macro-fill carbs" style="width: ${Math.round((snap.macros.carbs / maxMacro) * 100)}%"></div>
          </div>
        </div>

        <div class="macro-item">
          <div class="macro-meta">
            <span class="macro-name">Proteínas</span>
            <span class="macro-grams">${snap.macros.protein}g</span>
          </div>
          <div class="macro-track">
            <div class="macro-fill protein" style="width: ${Math.round((snap.macros.protein / maxMacro) * 100)}%"></div>
          </div>
        </div>

        <div class="macro-item">
          <div class="macro-meta">
            <span class="macro-name">Gorduras</span>
            <span class="macro-grams">${snap.macros.fats}g</span>
          </div>
          <div class="macro-track">
            <div class="macro-fill fats" style="width: ${Math.round((snap.macros.fats / maxMacro) * 100)}%"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- Card 4: Treino do Dia -->
    <section class="card">
      <div class="card-header">
        <div class="card-title-group">
          <span class="card-eyebrow">Treino Sugerido · ${workout.duration}</span>
          <h2 class="card-title">${workout.title}</h2>
        </div>
      </div>
      <p class="list-row-sub" style="margin: 0 0 14px 0;">${workout.focus}</p>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px;">
        <button id="go-workout-btn" class="btn-secondary" type="button">Ver exercícios</button>
        <button id="toggle-workout-done" class="btn-primary ${isWorkoutDone ? 'completed' : ''}" type="button">
          ${isWorkoutDone ? 'Concluído ✓' : 'Concluir treino'}
        </button>
      </div>
    </section>
  `;

  const goProfileBtn = document.getElementById('go-profile-btn');
  if (goProfileBtn) {
    goProfileBtn.addEventListener('click', () => {
      activeTab = 'profile';
      render();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const sentinel = document.getElementById('metabolic-sentinel');
  const stickyCard = document.getElementById('metabolic-sticky-card');
  if (sentinel && stickyCard && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        stickyCard.classList.toggle('is-stuck', !entry.isIntersecting);
      },
      { rootMargin: '-68px 0px 0px 0px', threshold: 0 }
    );
    observer.observe(sentinel);
  }

  const stepsInput = document.getElementById('steps-number-input');
  const stepsSlider = document.getElementById('steps-slider');

  stepsInput.addEventListener('change', (e) => {
    updateStepsAndRecalculate(e.target.value);
    showToast('Passos atualizados! GET e dieta recalculados.');
  });

  stepsSlider.addEventListener('change', (e) => {
    updateStepsAndRecalculate(e.target.value);
  });

  mainFeed.querySelectorAll('[data-add-steps]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const delta = Number(btn.dataset.addSteps);
      updateStepsAndRecalculate(todayLog.steps + delta);
      showToast(`+${delta.toLocaleString('pt-BR')} passos adicionados`);
    });
  });

  mainFeed.querySelectorAll('[data-set-steps]').forEach((btn) => {
    btn.addEventListener('click', () => {
      updateStepsAndRecalculate(Number(btn.dataset.setSteps));
    });
  });

  document.getElementById('go-workout-btn').addEventListener('click', () => {
    activeTab = 'workout';
    render();
  });

  document.getElementById('toggle-workout-done').addEventListener('click', () => {
    state.completedWorkouts[workoutDoneKey] = !isWorkoutDone;
    state = upsertTodayLog(state, {
      weightKg: state.profile.weightKg,
      steps: todayLog.steps,
      cycleType: selectedDay.type,
      workoutDone: !isWorkoutDone,
    });
    saveState(state);
    render();
    showToast(!isWorkoutDone ? 'Treino registrado no histórico!' : 'Treino desmarcado.');
  });
}

function renderDietTab(snap, selectedDay) {
  const diet = generateDietPlan(snap);
  const highSnap = calculateMetabolicSnapshot(state.profile, getTodayLog().steps, 'high');
  const modSnap = calculateMetabolicSnapshot(state.profile, getTodayLog().steps, 'moderate');
  const lowSnap = calculateMetabolicSnapshot(state.profile, getTodayLog().steps, 'low');
  const carbPct = Math.round(snap.carbBias * 100);
  const fatPct = 100 - carbPct;
  const cycleIntensity = state.profile.macroCycleIntensity || 'moderate';

  mainFeed.innerHTML = `
    <section class="card">
      <div class="card-header">
        <div class="card-title-group">
          <span class="card-eyebrow">Personalização</span>
          <h1 class="card-title">Ajustar Macronutrientes</h1>
        </div>
        <span class="pill-badge">${snap.targetCalories} kcal</span>
      </div>

      <div class="list-stack">
        <div class="list-row">
          <div class="list-row-top">
            <span class="list-row-title">Proteína por kg</span>
            <span class="list-row-meta">${snap.proteinPerKg.toFixed(1)} g/kg (${snap.macros.protein}g)</span>
          </div>
          <input id="macro-protein-slider" class="range-slider" style="margin: 6px 0 0;" type="range" min="1.2" max="3.0" step="0.1" value="${snap.proteinPerKg}" aria-label="Proteína em gramas por kg" />
        </div>

        <div class="list-row">
          <div class="list-row-top">
            <span class="list-row-title">Balanço Carbo / Gordura</span>
            <span class="list-row-meta">${carbPct}% Carbo · ${fatPct}% Gord</span>
          </div>
          <input id="macro-carb-slider" class="range-slider" style="margin: 6px 0 0; accent-color: var(--accent-primary);" type="range" min="20" max="80" step="5" value="${carbPct}" aria-label="Proporção de carboidratos versus gorduras" />
        </div>

        <div class="field">
          <label for="macro-cycle-intensity">Variação do Ciclo de Carboidratos</label>
          <select id="macro-cycle-intensity">
            <option value="fixed" ${cycleIntensity === 'fixed' ? 'selected' : ''}>Fixo (0% — macros iguais todo dia)</option>
            <option value="soft" ${cycleIntensity === 'soft' ? 'selected' : ''}>Suave (±6% calorias entre dias)</option>
            <option value="moderate" ${cycleIntensity === 'moderate' ? 'selected' : ''}>Moderado (±12% padrão recomendado)</option>
            <option value="intense" ${cycleIntensity === 'intense' ? 'selected' : ''}>Intenso (±18% maior contraste)</option>
          </select>
        </div>

        <button id="macro-reset-btn" class="btn-secondary" type="button">Restaurar padrão do objetivo</button>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <div class="card-title-group">
          <span class="card-eyebrow">Estratégia Semanal</span>
          <h2 class="card-title">Ciclo de Carboidratos</h2>
        </div>
        <span class="pill-badge ${selectedDay.type}">${selectedDay.badge}</span>
      </div>
      <div class="list-stack">
        <div class="list-row">
          <div class="list-row-top">
            <span class="list-row-title">Dia Alto (High Carb)</span>
            <span class="pill-badge high">${highSnap.targetCalories} kcal</span>
          </div>
          <span class="list-row-sub">P ${highSnap.macros.protein}g · C ${highSnap.macros.carbs}g · G ${highSnap.macros.fats}g — Treinos pesados (Seg / Qui)</span>
        </div>
        <div class="list-row">
          <div class="list-row-top">
            <span class="list-row-title">Dia Médio (Equilíbrio)</span>
            <span class="pill-badge moderate">${modSnap.targetCalories} kcal</span>
          </div>
          <span class="list-row-sub">P ${modSnap.macros.protein}g · C ${modSnap.macros.carbs}g · G ${modSnap.macros.fats}g — Treinos moderados (Ter / Sex / Sáb)</span>
        </div>
        <div class="list-row">
          <div class="list-row-top">
            <span class="list-row-title">Dia Baixo (Low Carb)</span>
            <span class="pill-badge low">${lowSnap.targetCalories} kcal</span>
          </div>
          <span class="list-row-sub">P ${lowSnap.macros.protein}g · C ${lowSnap.macros.carbs}g · G ${lowSnap.macros.fats}g — Cardio leve & passos (Qua / Dom)</span>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <div class="card-title-group">
          <span class="card-eyebrow">Cardápio Dinâmico · ${selectedDay.dayName}</span>
          <h2 class="card-title">Dieta do Dia</h2>
        </div>
      </div>
      <p class="list-row-sub" style="margin: 0 0 14px 0;">${diet.summary}</p>
      <div class="list-stack">
        ${diet.meals
          .map(
            (m) => `
          <div class="list-row">
            <div class="list-row-top">
              <span class="list-row-title">${m.time} · ${m.name}</span>
              <span class="list-row-meta">${m.macros}</span>
            </div>
            <span class="list-row-sub">${m.foods}</span>
          </div>
        `
          )
          .join('')}
      </div>
    </section>
  `;

  document.getElementById('macro-protein-slider').addEventListener('change', (e) => {
    state.profile.proteinPerKg = parseFloat(e.target.value);
    saveState(state);
    render();
    showToast(`Proteína ajustada para ${state.profile.proteinPerKg.toFixed(1)} g/kg`);
  });

  document.getElementById('macro-carb-slider').addEventListener('change', (e) => {
    state.profile.carbBias = parseInt(e.target.value, 10) / 100;
    saveState(state);
    render();
    showToast('Proporção de carboidratos e gorduras atualizada!');
  });

  document.getElementById('macro-cycle-intensity').addEventListener('change', (e) => {
    state.profile.macroCycleIntensity = e.target.value;
    saveState(state);
    render();
    showToast('Intensidade do ciclo atualizada!');
  });

  document.getElementById('macro-reset-btn').addEventListener('click', () => {
    const defaultGoal = GOALS[state.profile.goal] || GOALS.recomp;
    state.profile.proteinPerKg = defaultGoal.proteinPerKg;
    state.profile.carbBias = 0.59;
    state.profile.macroCycleIntensity = 'moderate';
    saveState(state);
    render();
    showToast('Macros restaurados para o padrão do objetivo.');
  });
}

function renderWorkoutTab(selectedDay) {
  const workout = WORKOUT_LIBRARY[selectedDay.workoutId];
  const today = getTodayISO();

  mainFeed.innerHTML = `
    <section class="card">
      <div class="card-header">
        <div class="card-title-group">
          <span class="card-eyebrow">${selectedDay.dayName} · ${workout.intensity}</span>
          <h1 class="card-title">${workout.title}</h1>
        </div>
        <span class="pill-badge">${workout.duration}</span>
      </div>
      <p class="list-row-sub" style="margin: 0 0 16px 0;">${workout.focus}</p>

      <div class="list-stack">
        ${workout.exercises
          .map((ex, idx) => {
            const key = `${today}_${workout.id}_ex_${idx}`;
            const done = Boolean(state.completedWorkouts[key]);
            return `
              <div class="exercise-row ${done ? 'done' : ''}" data-ex-key="${key}">
                <div>
                  <div class="list-row-title">${ex.name}</div>
                  <div class="list-row-sub">${ex.sets} · Descanso ${ex.rest}</div>
                </div>
                <div class="check-circle">${done ? '✓' : ''}</div>
              </div>
            `;
          })
          .join('')}
      </div>
    </section>
  `;

  mainFeed.querySelectorAll('.exercise-row').forEach((row) => {
    row.addEventListener('click', () => {
      const key = row.dataset.exKey;
      state.completedWorkouts[key] = !state.completedWorkouts[key];
      saveState(state);
      render();
    });
  });
}

function renderChartsTab(todayLog, selectedDay) {
  const firstWeight = state.logs[0]?.weightKg ?? state.profile.weightKg;
  const lastWeight = state.logs[state.logs.length - 1]?.weightKg ?? state.profile.weightKg;
  const weightDelta = (lastWeight - firstWeight).toFixed(1);
  const deltaSign = Number(weightDelta) > 0 ? `+${weightDelta}` : weightDelta;

  mainFeed.innerHTML = `
    <section class="card">
      <div class="card-header">
        <div class="card-title-group">
          <span class="card-eyebrow">Check-in Rápido</span>
          <h1 class="card-title">Registrar Evolução de Hoje</h1>
        </div>
      </div>
      <form id="checkin-form" class="form-grid">
        <div class="field">
          <label for="checkin-weight">Peso hoje (kg)</label>
          <input id="checkin-weight" type="number" step="0.1" min="30" max="250" value="${todayLog.weightKg ?? ''}" placeholder="Ex: 74.5" required />
        </div>
        <div class="field">
          <label for="checkin-steps">Passos hoje</label>
          <input id="checkin-steps" type="number" step="100" min="0" max="50000" value="${todayLog.steps}" required />
        </div>
        <div class="field full">
          <button class="btn-primary" type="submit">Salvar registro de hoje</button>
        </div>
      </form>
    </section>

    <section class="card">
      <div class="card-header">
        <div class="card-title-group">
          <span class="card-eyebrow">Tendência Corporal</span>
          <h2 class="card-title">Evolução do Peso (kg)</h2>
        </div>
        <span class="pill-badge">${deltaSign} kg no período</span>
      </div>
      <div class="chart-wrap">${renderWeightChart(state.logs)}</div>
    </section>

    <section class="card">
      <div class="card-header">
        <div class="card-title-group">
          <span class="card-eyebrow">Consistência NEAT</span>
          <h2 class="card-title">Passos Diários vs Meta</h2>
        </div>
        <span class="pill-badge low">Meta ${(state.profile.stepGoal / 1000).toFixed(1)}k</span>
      </div>
      <div class="chart-wrap">${renderStepsChart(state.logs, state.profile.stepGoal)}</div>
    </section>

    <section class="card">
      <div class="card-header">
        <div class="card-title-group">
          <span class="card-eyebrow">Energia & Ciclo</span>
          <h2 class="card-title">TMB vs GET vs Meta Calórica</h2>
        </div>
      </div>
      <div class="chart-wrap">${renderMetabolicChart(state.logs)}</div>
      <div class="chart-legend">
        <span><i class="legend-dot" style="background: var(--accent-secondary);"></i>GET (Total)</span>
        <span><i class="legend-dot" style="background: var(--accent-primary);"></i>Meta Calórica</span>
        <span><i class="legend-dot" style="background: var(--color-steps);"></i>TMB (Basal)</span>
      </div>
    </section>

    <section class="card">
      <div class="card-header">
        <div class="card-title-group">
          <span class="card-eyebrow">Backup & Relatório</span>
          <h2 class="card-title">Exportar Dados</h2>
        </div>
      </div>
      <p class="list-row-sub" style="margin: 0 0 12px 0;">
        Gere um arquivo <strong>.txt</strong> com seu perfil, TMB, GET, passos, ciclo, dieta, treino e todo o histórico de evolução.
      </p>
      <button id="export-txt-charts-btn" class="btn-primary" type="button">Gerar arquivo .txt completo</button>
    </section>
  `;

  document.getElementById('export-txt-charts-btn').addEventListener('click', downloadReportTxt);

  document.getElementById('checkin-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const w = parseFloat(document.getElementById('checkin-weight').value);
    const s = parseInt(document.getElementById('checkin-steps').value, 10);
    if (!Number.isFinite(w) || !Number.isFinite(s)) return;
    state = upsertTodayLog(state, {
      weightKg: w,
      steps: s,
      cycleType: selectedDay.type,
    });
    saveState(state);
    render();
    showToast('Evolução de hoje salva nos gráficos!');
  });
}

function renderProfileTab(todayLog, selectedDay) {
  const p = state.profile;
  mainFeed.innerHTML = `
    <section class="card">
      <div class="card-header">
        <div class="card-title-group">
          <span class="card-eyebrow">Dados Biométricos & Perfil</span>
          <h1 class="card-title">Seu Perfil Metabólico</h1>
        </div>
      </div>

      <form id="profile-form" class="form-grid">
        <div class="field full">
          <label>Sexo Biológico (Equação Mifflin-St Jeor)</label>
          <div class="segmented-group">
            <button type="button" class="segmented-btn ${p.sex === 'male' ? 'active' : ''}" data-sex="male">Masculino</button>
            <button type="button" class="segmented-btn ${p.sex === 'female' ? 'active' : ''}" data-sex="female">Feminino</button>
          </div>
        </div>

        <div class="field">
          <label for="prof-age">Idade (anos)</label>
          <input id="prof-age" type="number" min="14" max="99" value="${p.age ?? ''}" placeholder="Ex: 28" required />
        </div>

        <div class="field">
          <label for="prof-height">Altura (cm)</label>
          <input id="prof-height" type="number" min="120" max="230" value="${p.heightCm ?? ''}" placeholder="Ex: 175" required />
        </div>

        <div class="field">
          <label for="prof-weight">Peso Atual (kg)</label>
          <input id="prof-weight" type="number" step="0.1" min="30" max="250" value="${p.weightKg ?? ''}" placeholder="Ex: 74.5" required />
        </div>

        <div class="field">
          <label for="prof-steps-goal">Meta de Passos</label>
          <input id="prof-steps-goal" type="number" step="500" min="2000" max="30000" value="${p.stepGoal ?? 9000}" required />
        </div>

        <div class="field full">
          <label for="prof-activity">Perfil de Atividade (Treinos)</label>
          <select id="prof-activity">
            ${Object.values(ACTIVITY_PROFILES)
              .map((a) => `<option value="${a.id}" ${p.activity === a.id ? 'selected' : ''}>${a.label} — ${a.description}</option>`)
              .join('')}
          </select>
        </div>

        <div class="field full">
          <label for="prof-goal">Objetivo</label>
          <select id="prof-goal">
            ${Object.values(GOALS)
              .map((g) => `<option value="${g.id}" ${p.goal === g.id ? 'selected' : ''}>${g.label} — ${g.description}</option>`)
              .join('')}
          </select>
        </div>

        <div class="field full" id="weekly-loss-field" style="display: ${p.goal === 'cut' ? 'flex' : 'none'};">
          <label for="prof-weekly-loss">Meta de Perda Semanal (kg/semana) · Déficit: -<span id="weekly-loss-kcal">${Math.round((p.weeklyLossKg ?? 0.5) * 1100)}</span> kcal/dia</label>
          <input id="prof-weekly-loss" type="number" step="0.05" min="0.1" max="1.2" value="${p.weeklyLossKg ?? 0.5}" />
        </div>

        <div class="field full">
          <button class="btn-primary" type="submit">Aplicar e Recalcular Tudo</button>
        </div>
        <div class="field full">
          <button id="export-txt-profile-btn" class="btn-secondary" type="button">Gerar arquivo .txt completo</button>
        </div>
        <div class="field full">
          <button id="reset-demo-btn" class="btn-secondary" type="button">Zerar perfil e histórico</button>
        </div>
      </form>
    </section>
  `;

  let selectedSex = p.sex;
  mainFeed.querySelectorAll('[data-sex]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedSex = btn.dataset.sex;
      mainFeed.querySelectorAll('[data-sex]').forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  const goalSelect = document.getElementById('prof-goal');
  const weeklyLossField = document.getElementById('weekly-loss-field');
  const weeklyLossInput = document.getElementById('prof-weekly-loss');
  const weeklyLossKcal = document.getElementById('weekly-loss-kcal');

  goalSelect.addEventListener('change', () => {
    weeklyLossField.style.display = goalSelect.value === 'cut' ? 'flex' : 'none';
  });

  weeklyLossInput.addEventListener('input', () => {
    const val = Math.max(0, parseFloat(weeklyLossInput.value) || 0);
    weeklyLossKcal.textContent = Math.round(val * 1100);
  });

  document.getElementById('profile-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const nextGoal = goalSelect.value;
    const nextWeeklyLoss = Math.min(1.2, Math.max(0.1, parseFloat(weeklyLossInput.value) || 0.5));
    state.profile = {
      ...state.profile,
      sex: selectedSex,
      age: parseInt(document.getElementById('prof-age').value, 10),
      heightCm: parseInt(document.getElementById('prof-height').value, 10),
      weightKg: parseFloat(document.getElementById('prof-weight').value),
      stepGoal: parseInt(document.getElementById('prof-steps-goal').value, 10),
      activity: document.getElementById('prof-activity').value,
      goal: nextGoal,
      weeklyLossKg: nextWeeklyLoss,
    };
    state = upsertTodayLog(state, {
      weightKg: state.profile.weightKg,
      steps: todayLog.steps,
      cycleType: selectedDay.type,
    });
    saveState(state);
    render();
    showToast('Perfil salvo! TMB, GET, perda semanal e dieta atualizados.');
  });

  document.getElementById('export-txt-profile-btn').addEventListener('click', downloadReportTxt);

  document.getElementById('reset-demo-btn').addEventListener('click', () => {
    state = getDefaultState();
    saveState(state);
    applyTheme(state.theme);
    render();
    showToast('Dados restaurados para o padrão inicial.');
  });
}

function render() {
  renderStories();

  const todayLog = getTodayLog();
  const selectedDay = getSelectedCycleDay();
  const snap = calculateMetabolicSnapshot(state.profile, todayLog.steps, selectedDay.type);

  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.tab === activeTab);
  });

  if (activeTab === 'home') renderHomeTab(snap, todayLog, selectedDay);
  else if (activeTab === 'diet') renderDietTab(snap, selectedDay);
  else if (activeTab === 'workout') renderWorkoutTab(selectedDay);
  else if (activeTab === 'charts') renderChartsTab(todayLog, selectedDay);
  else if (activeTab === 'profile') renderProfileTab(todayLog, selectedDay);
}

/* --- Navegação e Eventos Globais --- */
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeTab = btn.dataset.tab;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

themeToggleBtn.addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme(state.theme);
  saveState(state);
});

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  installBtn.classList.remove('hidden');
});

installBtn.addEventListener('click', async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installBtn.classList.add('hidden');
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

applyTheme(state.theme);
render();
