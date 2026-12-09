/**
 * PULSO FIT — Gráficos SVG Nativos (Zero Dependências / 100% Offline)
 */

function shortDateLabel(iso) {
  const [, m, d] = iso.split('-');
  return `${d}/${m}`;
}

export function renderWeightChart(logs) {
  const data = logs.slice(-14);
  if (data.length === 0) return '<p class="list-row-sub">Sem registros ainda.</p>';

  const width = 380;
  const height = 170;
  const padL = 36;
  const padR = 14;
  const padT = 18;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const weights = data.map((d) => d.weightKg);
  const minW = Math.floor((Math.min(...weights) - 0.8) * 10) / 10;
  const maxW = Math.ceil((Math.max(...weights) + 0.8) * 10) / 10;
  const range = Math.max(0.5, maxW - minW);

  const pts = data.map((d, i) => {
    const x = padL + (data.length === 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
    const y = padT + plotH - ((d.weightKg - minW) / range) * plotH;
    return { x, y, label: shortDateLabel(d.date), val: d.weightKg };
  });

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  return `
    <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Gráfico de evolução de peso">
      <defs>
        <linearGradient id="weightGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="var(--accent-primary)" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="var(--accent-primary)" stop-opacity="0.0"/>
        </linearGradient>
      </defs>
      <line x1="${padL}" y1="${padT}" x2="${width - padR}" y2="${padT}" stroke="var(--border-hairline)" stroke-dasharray="3 3"/>
      <line x1="${padL}" y1="${padT + plotH / 2}" x2="${width - padR}" y2="${padT + plotH / 2}" stroke="var(--border-hairline)" stroke-dasharray="3 3"/>
      <line x1="${padL}" y1="${padT + plotH}" x2="${width - padR}" y2="${padT + plotH}" stroke="var(--border-hairline)"/>
      <text x="${padL - 6}" y="${padT + 4}" text-anchor="end" font-size="10" fill="var(--text-muted)">${maxW.toFixed(1)}</text>
      <text x="${padL - 6}" y="${padT + plotH + 3}" text-anchor="end" font-size="10" fill="var(--text-muted)">${minW.toFixed(1)}</text>
      <path d="${areaPath}" fill="url(#weightGrad)" />
      <path d="${linePath}" fill="none" stroke="var(--accent-primary)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
      ${pts
        .map(
          (p, i) => `
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${i === pts.length - 1 ? 4.5 : 3}" fill="var(--bg-surface)" stroke="var(--accent-primary)" stroke-width="2.2" />
          ${
            i === 0 || i === pts.length - 1 || i === Math.floor(pts.length / 2)
              ? `<text x="${p.x.toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="10" fill="var(--text-muted)">${p.label}</text>`
              : ''
          }
        `
        )
        .join('')}
    </svg>
  `;
}

export function renderStepsChart(logs, stepGoal) {
  const data = logs.slice(-10);
  if (data.length === 0) return '<p class="list-row-sub">Sem registros de passos.</p>';

  const width = 380;
  const height = 165;
  const padL = 38;
  const padR = 12;
  const padT = 16;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const maxSteps = Math.max(stepGoal * 1.15, ...data.map((d) => d.steps), 1000);
  const goalY = padT + plotH - (stepGoal / maxSteps) * plotH;
  const barSlot = plotW / data.length;
  const barW = Math.min(22, barSlot * 0.56);

  return `
    <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Gráfico de passos diários">
      <line x1="${padL}" y1="${goalY.toFixed(1)}" x2="${width - padR}" y2="${goalY.toFixed(1)}" stroke="var(--color-steps)" stroke-width="1.4" stroke-dasharray="4 3"/>
      <text x="${padL - 5}" y="${(goalY + 3).toFixed(1)}" text-anchor="end" font-size="9.5" font-weight="600" fill="var(--color-steps)">${Math.round(stepGoal / 1000)}k</text>
      <line x1="${padL}" y1="${padT + plotH}" x2="${width - padR}" y2="${padT + plotH}" stroke="var(--border-hairline)"/>
      ${data
        .map((d, i) => {
          const barH = Math.max(4, (d.steps / maxSteps) * plotH);
          const x = padL + i * barSlot + (barSlot - barW) / 2;
          const y = padT + plotH - barH;
          const hitGoal = d.steps >= stepGoal;
          return `
            <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${barH.toFixed(1)}" rx="5" fill="${hitGoal ? 'var(--color-steps)' : 'var(--accent-secondary)'}" opacity="${hitGoal ? '0.92' : '0.48'}" />
            <text x="${(x + barW / 2).toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">${shortDateLabel(d.date)}</text>
          `;
        })
        .join('')}
    </svg>
  `;
}

export function renderMetabolicChart(logs) {
  const data = logs.slice(-10);
  if (data.length === 0) return '';

  const width = 380;
  const height = 170;
  const padL = 40;
  const padR = 14;
  const padT = 16;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const allVals = data.flatMap((d) => [d.tmb, d.get, d.targetCalories]);
  const minV = Math.floor((Math.min(...allVals) - 150) / 100) * 100;
  const maxV = Math.ceil((Math.max(...allVals) + 150) / 100) * 100;
  const range = Math.max(200, maxV - minV);

  const mapLine = (key) =>
    data
      .map((d, i) => {
        const x = padL + (data.length === 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
        const y = padT + plotH - ((d[key] - minV) / range) * plotH;
        return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');

  return `
    <svg class="chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Gráfico de TMB, GET e Meta Calórica">
      <line x1="${padL}" y1="${padT}" x2="${width - padR}" y2="${padT}" stroke="var(--border-hairline)" stroke-dasharray="3 3"/>
      <line x1="${padL}" y1="${padT + plotH}" x2="${width - padR}" y2="${padT + plotH}" stroke="var(--border-hairline)"/>
      <text x="${padL - 6}" y="${padT + 4}" text-anchor="end" font-size="9.5" fill="var(--text-muted)">${maxV}</text>
      <text x="${padL - 6}" y="${padT + plotH + 3}" text-anchor="end" font-size="9.5" fill="var(--text-muted)">${minV}</text>
      <path d="${mapLine('get')}" fill="none" stroke="var(--accent-secondary)" stroke-width="2.4" stroke-linecap="round"/>
      <path d="${mapLine('targetCalories')}" fill="none" stroke="var(--accent-primary)" stroke-width="2.2" stroke-dasharray="4 3" stroke-linecap="round"/>
      <path d="${mapLine('tmb')}" fill="none" stroke="var(--color-steps)" stroke-width="2" stroke-linecap="round"/>
      ${data
        .map((d, i) => {
          const x = padL + (data.length === 1 ? plotW / 2 : (i / (data.length - 1)) * plotW);
          return i === 0 || i === data.length - 1 || i === Math.floor(data.length / 2)
            ? `<text x="${x.toFixed(1)}" y="${height - 8}" text-anchor="middle" font-size="9.5" fill="var(--text-muted)">${shortDateLabel(d.date)}</text>`
            : '';
        })
        .join('')}
    </svg>
  `;
}
