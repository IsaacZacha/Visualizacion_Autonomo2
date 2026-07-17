
(() => {
  const DATA = window.SSC_DATA;
  const COLORS = {
    bg: '#06111d',
    card: '#0d2032',
    text: '#eef7ff',
    muted: '#9fb5c7',
    cyan: '#38bdf8',
    teal: '#2dd4bf',
    orange: '#f59e0b',
    negative: '#fb7185',
    positive: '#34d399',
    purple: '#a78bfa',
    grid: 'rgba(159,181,199,.14)'
  };

  const numberES = new Intl.NumberFormat('es-EC');
  const pctES = new Intl.NumberFormat('es-EC', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const fmt = {
    number: value => numberES.format(Math.round(Number(value) || 0)),
    signed: value => {
      const n = Number(value) || 0;
      return `${n > 0 ? '+' : n < 0 ? '−' : ''}${numberES.format(Math.abs(Math.round(n)))}`;
    },
    pct: value => {
      const n = Number(value) || 0;
      return `${n > 0 ? '+' : n < 0 ? '−' : ''}${pctES.format(Math.abs(n))} %`;
    },
    compact: value => {
      const n = Number(value) || 0;
      const abs = Math.abs(n);
      if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(2).replace('.', ',')} M`;
      if (abs >= 1_000) return `${(n / 1_000).toFixed(1).replace('.', ',')} mil`;
      return numberES.format(Math.round(n));
    }
  };

  function normalize(value) {
    return String(value ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z0-9Ññ ]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .toUpperCase()
      .replace('SANTO DOMINGO DE LOS TSACHILAS', 'SANTO DOMINGO DE LOS TSACHILAS')
      .replace('GALAPAGOS', 'GALAPAGOS');
  }

  const baseLayout = {
    paper_bgcolor: 'rgba(0,0,0,0)',
    plot_bgcolor: 'rgba(0,0,0,0)',
    font: { family: 'Inter, system-ui, sans-serif', color: COLORS.text, size: 12 },
    margin: { l: 58, r: 18, t: 22, b: 48 },
    hoverlabel: { bgcolor: '#10283d', bordercolor: COLORS.cyan, font: { color: COLORS.text } },
    xaxis: { gridcolor: COLORS.grid, zerolinecolor: 'rgba(255,255,255,.25)', tickfont: { color: COLORS.muted } },
    yaxis: { gridcolor: COLORS.grid, zerolinecolor: 'rgba(255,255,255,.25)', tickfont: { color: COLORS.muted } },
    showlegend: false
  };

  const config = {
    responsive: true,
    displaylogo: false,
    scrollZoom: false,
    modeBarButtonsToRemove: ['lasso2d', 'select2d', 'autoScale2d']
  };

  function deepMerge(target, source) {
    const out = { ...target };
    Object.entries(source || {}).forEach(([key, value]) => {
      if (value && typeof value === 'object' && !Array.isArray(value)) {
        out[key] = deepMerge(target[key] || {}, value);
      } else {
        out[key] = value;
      }
    });
    return out;
  }

  function layout(overrides = {}) {
    return deepMerge(baseLayout, overrides);
  }

  function axisRange(values, padding = .12, includeZero = false) {
    const clean = values.filter(Number.isFinite);
    if (!clean.length) return undefined;
    let min = Math.min(...clean);
    let max = Math.max(...clean);
    if (includeZero) {
      min = Math.min(0, min);
      max = Math.max(0, max);
    }
    const span = Math.max(max - min, Math.abs(max) * .02, 1);
    return [min - span * padding, max + span * padding];
  }

  function provinceOptions(select, includeNational = true, includeAll = false) {
    if (!select) return;
    const current = select.value;
    select.innerHTML = '';
    if (includeNational) select.add(new Option('Todo Ecuador', 'NATIONAL'));
    if (includeAll) select.add(new Option('Todo Ecuador', 'ALL'));
    DATA.provinceSummary
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name, 'es'))
      .forEach(p => select.add(new Option(p.name, p.key)));
    if ([...select.options].some(o => o.value === current)) select.value = current;
  }

  function monthOptions(select, defaultIndex = DATA.meta.monthLabels.length - 1) {
    if (!select) return;
    select.innerHTML = '';
    DATA.meta.monthLabels.forEach((label, index) => select.add(new Option(label, String(index))));
    select.value = String(defaultIndex);
  }

  function monthlyForScope(scope) {
    if (!scope || scope === 'NATIONAL') return DATA.national.monthly;
    return DATA.provinces[scope]?.monthly || DATA.national.monthly;
  }

  function relationsForScope(scope) {
    if (!scope || scope === 'NATIONAL') return DATA.national.relationsByGender;
    return DATA.provinces[scope]?.relationsByGender || DATA.national.relationsByGender;
  }

  function roleForScope(scope) {
    if (!scope || scope === 'NATIONAL') return DATA.national.roles;
    return DATA.provinces[scope]?.roles || DATA.national.roles;
  }

  window.SSCUtils = {
    DATA, COLORS, fmt, normalize, layout, config, axisRange,
    provinceOptions, monthOptions, monthlyForScope, relationsForScope, roleForScope
  };
})();
