
(() => {
  window.SSCCharts = window.SSCCharts || {};
  const { DATA, COLORS, fmt, layout, config, axisRange } = window.SSCUtils;
  let initialized = false;

  function seriesForMode(mode) {
    const values = DATA.national.monthly;
    if (mode === 'index') {
      return {
        y: values.map(v => v / values[0] * 100),
        label: 'Índice enero = 100',
        suffix: '',
        tickformat: '.2f',
        hover: '%{y:.2f}'
      };
    }
    if (mode === 'change') {
      return {
        y: values.map(v => v - values[0]),
        label: 'Cambio acumulado desde enero',
        suffix: ' personas',
        tickformat: ',.0f',
        hover: '%{y:+,.0f} personas'
      };
    }
    return {
      y: values,
      label: 'Conteo mensual',
      suffix: ' personas',
      tickformat: ',.0f',
      hover: '%{y:,.0f} personas'
    };
  }

  async function drawTrend(mode = 'absolute', animate = true) {
    const s = seriesForMode(mode);
    const x = DATA.meta.monthLabels;
    const yRange = axisRange(s.y, .14, mode === 'change');
    const initial = s.y.map(() => mode === 'change' ? 0 : s.y[0]);
    const trace = {
      type: 'scatter',
      mode: 'lines+markers+text',
      x,
      y: animate ? initial : s.y,
      text: s.y.map((v, i) => i === 0 || i === s.y.length - 1 ? (mode === 'absolute' ? fmt.number(v) : mode === 'index' ? v.toFixed(2).replace('.', ',') : fmt.signed(v)) : ''),
      textposition: ['top left', 'top center', 'top center', 'top center', 'top center', 'top center', 'top right'],
      cliponaxis: false,
      line: { color: COLORS.cyan, width: 4, shape: 'spline', smoothing: .65 },
      marker: { size: 9, color: COLORS.bg, line: { color: COLORS.cyan, width: 3 } },
      fill: 'tozeroy',
      fillcolor: 'rgba(56,189,248,.08)',
      customdata: DATA.national.monthlyChanges,
      hovertemplate: `<b>%{x}</b><br>${s.hover}<br>Cambio mensual: %{customdata:+,.0f}<extra></extra>`
    };
    const target = document.getElementById('nationalTrend');
    await Plotly.react(target, [trace], layout({
      margin: { l: 72, r: 22, t: 30, b: 50 },
      yaxis: {
        range: yRange,
        tickformat: s.tickformat,
        title: { text: s.label, font: { size: 11, color: COLORS.muted } },
        gridcolor: COLORS.grid,
        zeroline: mode === 'change',
        zerolinecolor: 'rgba(255,255,255,.45)'
      },
      xaxis: { fixedrange: true, gridcolor: 'rgba(0,0,0,0)' },
      annotations: [{
        xref: 'paper', yref: 'paper', x: 1, y: 1.12,
        text: mode === 'absolute' ? 'Escala ampliada' : 'Comparación relativa',
        showarrow: false, font: { size: 10, color: COLORS.teal },
        bgcolor: 'rgba(45,212,191,.08)', borderpad: 5
      }]
    }), config);
    if (animate) {
      setTimeout(() => Plotly.animate(target, { data: [{ y: s.y }] }, {
        transition: { duration: 900, easing: 'cubic-in-out' },
        frame: { duration: 900, redraw: false }
      }), 120);
    }
    document.getElementById('trendSubtitle').textContent = s.label;
  }

  async function drawDelta(animate = true) {
    const x = DATA.meta.monthLabels.slice(1);
    const values = DATA.national.monthlyChanges.slice(1);
    const initial = values.map(() => 0);
    const trace = {
      type: 'bar',
      x,
      y: animate ? initial : values,
      marker: {
        color: values.map(v => v < 0 ? COLORS.negative : COLORS.positive),
        line: { color: 'rgba(255,255,255,.15)', width: 1 }
      },
      text: values.map(fmt.signed),
      textposition: 'outside',
      cliponaxis: false,
      hovertemplate: '<b>%{x}</b><br>%{y:+,.0f} personas<extra></extra>'
    };
    const target = document.getElementById('monthlyDelta');
    await Plotly.react(target, [trace], layout({
      margin: { l: 58, r: 16, t: 25, b: 58 },
      yaxis: {
        range: axisRange(values, .28, true),
        tickformat: ',.0f', gridcolor: COLORS.grid, zeroline: true,
        zerolinecolor: 'rgba(255,255,255,.5)'
      },
      xaxis: { tickangle: -35, gridcolor: 'rgba(0,0,0,0)' }
    }), config);
    if (animate) {
      setTimeout(() => Plotly.animate(target, { data: [{ y: values }] }, {
        transition: { duration: 750, easing: 'cubic-in-out' },
        frame: { duration: 750, redraw: false }
      }), 160);
    }
  }

  SSCCharts.initTrend = () => {
    if (initialized) return;
    initialized = true;
    const mode = document.getElementById('trendMode');
    mode.addEventListener('change', () => drawTrend(mode.value, true));
    document.getElementById('replayTrend').addEventListener('click', () => {
      drawTrend(mode.value, true);
      drawDelta(true);
    });
    drawTrend(mode.value, true);
    drawDelta(true);
  };

  SSCCharts.resizeTrend = () => {
    ['nationalTrend', 'monthlyDelta'].forEach(id => {
      const el = document.getElementById(id);
      if (el?.data) Plotly.Plots.resize(el);
    });
  };
})();
