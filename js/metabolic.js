/**
 * PULSO FIT — Motor Metabólico, Passos (NEAT), Ciclo de Carboidratos, Dieta e Treino
 */

export const ACTIVITY_PROFILES = {
  sedentary: {
    id: 'sedentary',
    label: 'Sedentário',
    shortLabel: 'Base',
    description: 'Rotina de escritório, sem treino estruturado',
    multiplier: 1.20,
    workoutDays: 2,
  },
  light: {
    id: 'light',
    label: 'Levemente Ativo',
    shortLabel: '1-3x/sem',
    description: '1 a 3 treinos leves/moderados por semana',
    multiplier: 1.32,
    workoutDays: 3,
  },
  moderate: {
    id: 'moderate',
    label: 'Moderado',
    shortLabel: '3-5x/sem',
    description: '3 a 5 treinos de musculação ou cardio/sem',
    multiplier: 1.45,
    workoutDays: 5,
  },
  intense: {
    id: 'intense',
    label: 'Atleta / Intenso',
    shortLabel: '5-6x/sem',
    description: 'Treinos intensos 5 a 6x por semana',
    multiplier: 1.58,
    workoutDays: 6,
  },
};

export const GOALS = {
  cut: {
    id: 'cut',
    label: 'Definição',
    description: 'Déficit calórico inteligente preservando massa magra',
    factor: 0.82,
    proteinPerKg: 2.1,
  },
  recomp: {
    id: 'recomp',
    label: 'Manutenção / Recomp',
    description: 'Equilíbrio calórico para recomposição corporal',
    factor: 1.0,
    proteinPerKg: 2.0,
  },
  bulk: {
    id: 'bulk',
    label: 'Hipertrofia',
    description: 'Superávit controlado para ganho de massa muscular',
    factor: 1.12,
    proteinPerKg: 1.85,
  },
};

export const WEEKDAYS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

/**
 * Ciclo semanal de 7 dias (0 = Domingo ... 6 = Sábado)
 * Cada dia define o nível de carboidrato e o foco de treino.
 */
export const WEEKLY_CYCLE_TEMPLATE = [
  { dayIndex: 0, dayName: 'Dom', type: 'low', label: 'Dia Baixo', badge: 'Low Carb', workoutId: 'rest_steps' },
  { dayIndex: 1, dayName: 'Seg', type: 'high', label: 'Dia Alto', badge: 'High Carb', workoutId: 'lower_quad' },
  { dayIndex: 2, dayName: 'Ter', type: 'moderate', label: 'Dia Médio', badge: 'Mod Carb', workoutId: 'upper_push' },
  { dayIndex: 3, dayName: 'Qua', type: 'low', label: 'Dia Baixo', badge: 'Low Carb', workoutId: 'cardio_core' },
  { dayIndex: 4, dayName: 'Qui', type: 'high', label: 'Dia Alto', badge: 'High Carb', workoutId: 'back_ham' },
  { dayIndex: 5, dayName: 'Sex', type: 'moderate', label: 'Dia Médio', badge: 'Mod Carb', workoutId: 'shoulders_arms' },
  { dayIndex: 6, dayName: 'Sáb', type: 'moderate', label: 'Dia Médio', badge: 'Mod Carb', workoutId: 'full_metabolic' },
];

export const WORKOUT_LIBRARY = {
  lower_quad: {
    id: 'lower_quad',
    title: 'Inferiores — Quadríceps & Glúteos',
    duration: '55 min',
    intensity: 'Alta (Dia High Carb)',
    focus: 'Força e volume em membros inferiores aproveitando maior estoque de glicogênio.',
    exercises: [
      { name: 'Agachamento Livre ou Guiado', sets: '4x 6–8 reps', rest: '120s' },
      { name: 'Leg Press 45°', sets: '4x 10–12 reps', rest: '90s' },
      { name: 'Cadeira Extensora', sets: '3x 12–15 reps', rest: '60s' },
      { name: 'Elevação Pélvica', sets: '3x 10–12 reps', rest: '90s' },
      { name: 'Panturrilha em Pé', sets: '4x 15 reps', rest: '45s' },
    ],
  },
  upper_push: {
    id: 'upper_push',
    title: 'Superiores — Peito, Ombros & Tríceps',
    duration: '50 min',
    intensity: 'Moderada',
    focus: 'Empurrar com controle excêntrico e progressão de carga.',
    exercises: [
      { name: 'Supino Inclinado com Halteres', sets: '4x 8–10 reps', rest: '90s' },
      { name: 'Supino Reto Barra ou Máquina', sets: '3x 8–10 reps', rest: '90s' },
      { name: 'Desenvolvimento Militar', sets: '3x 10 reps', rest: '75s' },
      { name: 'Elevação Lateral', sets: '4x 12–15 reps', rest: '45s' },
      { name: 'Tríceps Corda na Polia', sets: '3x 12 reps', rest: '60s' },
    ],
  },
  cardio_core: {
    id: 'cardio_core',
    title: 'Cardio Zona 2 + Core & Mobilidade',
    duration: '35 min',
    intensity: 'Leve / Recuperação (Dia Low Carb)',
    focus: 'Sensibilidade à insulina, oxidação lipídica e estabilidade do core.',
    exercises: [
      { name: 'Caminhada Inclinada ou Bike (Zona 2)', sets: '25 min contínuos', rest: '—' },
      { name: 'Prancha Isométrica', sets: '3x 45 seg', rest: '45s' },
      { name: 'Abdominal Infra na Paralela', sets: '3x 12–15 reps', rest: '45s' },
      { name: 'Mobilidade Torácica e Quadril', sets: '8 min fluxo', rest: '—' },
    ],
  },
  back_ham: {
    id: 'back_ham',
    title: 'Costas, Posterior & Bíceps',
    duration: '55 min',
    intensity: 'Alta (Dia High Carb)',
    focus: 'Cadeia posterior e puxadas pesadas com alta disponibilidade energética.',
    exercises: [
      { name: 'Puxada Alta Aberta', sets: '4x 8–10 reps', rest: '90s' },
      { name: 'Remada Curvada ou Cavalinho', sets: '4x 8–10 reps', rest: '90s' },
      { name: 'Stiff com Halteres ou Barra', sets: '3x 10 reps', rest: '90s' },
      { name: 'Mesa Flexora', sets: '3x 12 reps', rest: '60s' },
      { name: 'Rosca Direta Barra W', sets: '3x 10–12 reps', rest: '60s' },
    ],
  },
  shoulders_arms: {
    id: 'shoulders_arms',
    title: 'Ombros, Braços & Abdômen',
    duration: '45 min',
    intensity: 'Moderada',
    focus: 'Densidade de deltoides e braços com intervalos curtos.',
    exercises: [
      { name: 'Desenvolvimento com Halteres', sets: '4x 10 reps', rest: '75s' },
      { name: 'Elevação Lateral + Frontal', sets: '3x 12+10 reps', rest: '60s' },
      { name: 'Crucifixo Inverso na Máquina', sets: '3x 15 reps', rest: '45s' },
      { name: 'Rosca Alternada + Tríceps Francês', sets: '3x 12 reps', rest: '60s' },
      { name: 'Abdominal Supra na Polia', sets: '3x 15 reps', rest: '45s' },
    ],
  },
  full_metabolic: {
    id: 'full_metabolic',
    title: 'Full Body Metabólico',
    duration: '45 min',
    intensity: 'Moderada-Alta',
    focus: 'Estímulo global para manter o gasto energético elevado no fim de semana.',
    exercises: [
      { name: 'Agachamento Taça (Goblet)', sets: '3x 12 reps', rest: '60s' },
      { name: 'Flexão de Braço ou Supino', sets: '3x 12 reps', rest: '60s' },
      { name: 'Remada Baixa Triângulo', sets: '3x 12 reps', rest: '60s' },
      { name: 'Afundo Alternado', sets: '3x 10/perna', rest: '60s' },
      { name: 'Finalizador: Remo ou Esteira', sets: '10 min ritmo forte', rest: '—' },
    ],
  },
  rest_steps: {
    id: 'rest_steps',
    title: 'Recuperação Ativa & Meta de Passos',
    duration: '30 min',
    intensity: 'Leve (Dia Low Carb)',
    focus: 'Recuperação muscular, redução de estresse e manutenção do NEAT via passos.',
    exercises: [
      { name: 'Caminhada ao ar livre', sets: '30–40 min leves', rest: '—' },
      { name: 'Alongamento Global', sets: '10 min suaves', rest: '—' },
    ],
  },
};

export function isProfileComplete(profile) {
  return (
    Number(profile?.age) > 0 &&
    Number(profile?.heightCm) > 0 &&
    Number(profile?.weightKg) > 0
  );
}

/**
 * Calcula a Taxa Metabólica Basal (Mifflin-St Jeor)
 */
export function calculateTMB({ sex, weightKg, heightCm, age }) {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return Math.round(sex === 'female' ? base - 161 : base + 5);
}

/**
 * Calcula calorias queimadas pelos passos diários (NEAT dinâmico)
 */
export function calculateStepsCalories(steps, weightKg) {
  const safeSteps = Math.max(0, Number(steps) || 0);
  // Aproximação fisiológica: ~0.0005 kcal por passo por kg de massa corporal
  return Math.round(safeSteps * weightKg * 0.0005);
}

/**
 * Calcula todos os indicadores metabólicos e metas do dia
 */
export function calculateMetabolicSnapshot(profile, dailySteps, cycleType = 'moderate') {
  const activity = ACTIVITY_PROFILES[profile.activity] || ACTIVITY_PROFILES.moderate;
  const goal = GOALS[profile.goal] || GOALS.recomp;
  const proteinPerKg = Math.min(3.2, Math.max(1.0, Number(profile.proteinPerKg ?? goal.proteinPerKg)));
  const baseCarbBias = Math.min(0.80, Math.max(0.20, Number(profile.carbBias ?? 0.59)));
  const weeklyLossKg = profile.goal === 'cut' ? Math.max(0, Number(profile.weeklyLossKg ?? 0.5)) : 0;
  const dailyDeficitKcal = Math.round(weeklyLossKg * 1100);

  if (!isProfileComplete(profile)) {
    return {
      isConfigured: false,
      tmb: 0,
      baseGet: 0,
      stepsKcal: 0,
      get: 0,
      weeklyLossKg,
      dailyDeficitKcal,
      baseTargetCalories: 0,
      targetCalories: 0,
      proteinPerKg,
      carbBias: baseCarbBias,
      macros: { protein: 0, carbs: 0, fats: 0 },
      waterLiters: '0.0',
      cycleLabel: 'Aguardando perfil',
      cycleType,
      activityLabel: activity.label,
      goalLabel: goal.label,
    };
  }

  const tmb = calculateTMB(profile);

  const baseGet = Math.round(tmb * activity.multiplier);
  const stepsKcal = calculateStepsCalories(dailySteps, profile.weightKg);
  const get = baseGet + stepsKcal;

  // Ajuste pelo objetivo + perda semanal em kg (1 kg ≈ 7700 kcal -> 1100 kcal/dia por kg/semana)
  let baseTargetCalories;
  if (profile.goal === 'cut') {
    baseTargetCalories = Math.max(1100, get - dailyDeficitKcal);
  } else {
    baseTargetCalories = Math.round(get * goal.factor);
  }

  // Ajuste pelo dia do ciclo de carboidratos
  const cycleIntensityMap = {
    fixed: 0,
    soft: 0.06,
    moderate: 0.12,
    intense: 0.18,
  };
  const cycleAmp = cycleIntensityMap[profile.macroCycleIntensity || 'moderate'] ?? 0.12;

  const cycleAdjustments = {
    high: {
      calFactor: 1 + cycleAmp,
      carbBiasShift: cycleAmp > 0 ? 0.12 : 0,
      label: 'Dia Alto (High Carb)',
    },
    moderate: {
      calFactor: 1.0,
      carbBiasShift: 0,
      label: 'Dia Médio (Equilíbrio)',
    },
    low: {
      calFactor: 1 - cycleAmp,
      carbBiasShift: cycleAmp > 0 ? -0.20 : 0,
      label: 'Dia Baixo (Low Carb)',
    },
  };
  const cycle = cycleAdjustments[cycleType] || cycleAdjustments.moderate;
  const targetCalories = Math.max(1000, Math.round(baseTargetCalories * cycle.calFactor));

  // Proteína ajustável (g/kg) ou padrão do objetivo
  const proteinGrams = Math.round(profile.weightKg * proteinPerKg);
  const proteinKcal = proteinGrams * 4;

  // Calorias restantes distribuídas entre carboidratos e gorduras conforme preferência + ciclo
  const remainingKcal = Math.max(350, targetCalories - proteinKcal);
  const effectiveCarbRatio = Math.min(0.85, Math.max(0.15, baseCarbBias + cycle.carbBiasShift));
  const carbKcal = Math.round(remainingKcal * effectiveCarbRatio);
  const fatKcal = Math.max(160, remainingKcal - carbKcal);

  const carbGrams = Math.round(carbKcal / 4);
  const fatGrams = Math.round(fatKcal / 9);

  // Hidratação recomendada (ml): 35ml/kg + 250ml a cada 5000 passos
  const waterMl = Math.round(profile.weightKg * 35 + (dailySteps / 5000) * 250);

  return {
    isConfigured: true,
    tmb,
    baseGet,
    stepsKcal,
    get,
    weeklyLossKg,
    dailyDeficitKcal,
    baseTargetCalories,
    targetCalories,
    proteinPerKg,
    carbBias: baseCarbBias,
    macros: {
      protein: proteinGrams,
      carbs: carbGrams,
      fats: fatGrams,
    },
    waterLiters: (waterMl / 1000).toFixed(1),
    cycleLabel: cycle.label,
    cycleType,
    activityLabel: activity.label,
    goalLabel: goal.label,
  };
}

/**
 * Gera sugestões práticas de refeições adaptadas às calorias e ao ciclo de carboidratos
 */
export function generateDietPlan(snapshot) {
  const { macros, cycleType, targetCalories } = snapshot;

  const breakfastCarb = Math.round(macros.carbs * 0.22);
  const lunchCarb = Math.round(macros.carbs * 0.35);
  const snackCarb = Math.round(macros.carbs * 0.23);
  const dinnerCarb = Math.max(10, macros.carbs - (breakfastCarb + lunchCarb + snackCarb));

  const mealProtein = Math.round(macros.protein / 4);
  const mealFat = Math.round(macros.fats / 4);

  const carbSourceBreakfast =
    cycleType === 'high'
      ? 'Aveia em flocos + Banana + Mel'
      : cycleType === 'moderate'
        ? 'Pão integral ou Tapioca + Fruta'
        : 'Morangos ou Abacate (baixo carbo)';

  const carbSourceLunch =
    cycleType === 'high'
      ? 'Arroz branco/integral + Batata doce'
      : cycleType === 'moderate'
        ? 'Arroz integral ou Mandioquinha'
        : 'Mix de folhas + Abobrinha & Brócolis';

  const carbSourceSnack =
    cycleType === 'high'
      ? 'Iogurte natural + Granola + Maçã'
      : cycleType === 'moderate'
        ? '1 fruta média + Castanhas'
        : 'Castanhas-do-pará + Queijo branco';

  const carbSourceDinner =
    cycleType === 'high'
      ? 'Batata inglesa assada ou Arroz'
      : cycleType === 'moderate'
        ? 'Porção moderada de legumes/raízes'
        : 'Salada verde completa + Azeite extra virgem';

  return {
    summary: `Plano de ${targetCalories} kcal calibrado para ${snapshot.cycleLabel}`,
    meals: [
      {
        id: 'breakfast',
        time: '07:30',
        name: 'Café da Manhã',
        foods: `3 ovos mexidos (ou Whey/Tofu) + ${carbSourceBreakfast}`,
        macros: `P ${mealProtein}g · C ${breakfastCarb}g · G ${mealFat}g`,
      },
      {
        id: 'lunch',
        time: '12:30',
        name: 'Almoço',
        foods: `Peito de frango ou carne magra grelhada + ${carbSourceLunch} + Salada`,
        macros: `P ${mealProtein}g · C ${lunchCarb}g · G ${mealFat}g`,
      },
      {
        id: 'snack',
        time: '16:30',
        name: 'Pré-Treino / Lanche',
        foods: `Proteína magra ou Shake + ${carbSourceSnack}`,
        macros: `P ${mealProtein}g · C ${snackCarb}g · G ${mealFat}g`,
      },
      {
        id: 'dinner',
        time: '20:30',
        name: 'Jantar',
        foods: `Filé de peixe, frango ou omelete + ${carbSourceDinner}`,
        macros: `P ${mealProtein}g · C ${dinnerCarb}g · G ${mealFat}g`,
      },
    ],
  };
}
