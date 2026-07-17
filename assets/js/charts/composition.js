
(() => {
  window.SSCCharts = window.SSCCharts || {};
  const { DATA, COLORS, fmt, layout, config, axisRange, provinceOptions, roleForScope, relationsForScope, monthlyForScope } = window.SSCUtils;
  let initialized = false;

  function scopeName(scope) {
    return scope === 'NATIONAL' ? 'Todo Ecuador' : DATA.provinces[scope]?.name || 'Todo Ecuador';
  }

  function totalRelationSeries(scope) {
    const source = relationsForScope(scope);
    return Object.entries(source).map(([name, byGender]) => {
      const female = byGender.FEMENINO || Array(DATA.meta.monthLabels.length).fill(0);
      const male = byGender.MASCULINO || Array(DATA.meta.monthLabels.length).fill(0);
      const monthly = female.map((value, i) => value + (male[i] || 0));
      return { name, monthly };
    });
  }

  async function renderRoles() {
    const scope = document.getElementById('compositionScope').value;
    const roles = roleForScope(scope);
    const jefeIndex = roles.JEFE.map(v => v / roles.JEFE[0] * 100);
    const depIndex = roles.DEPENDIENTE.map(v => v / roles.DEPENDIENTE[0] * 100);
    const all = [...jefeIndex, ...depIndex];
    const ratioJan = roles.DEPENDIENTE[0] / roles.JEFE[0];
    const ratioJul = roles.DEPENDIENTE.at(-1) / roles.JEFE.at(-1);

    const traces = [
      {
        type: 'scatter', mode: 'lines+markers+text', name: 'Jefes',
        x: DATA.meta.monthLabels, y: jefeIndex,
        text: jefeIndex.map((v, i) => i === jefeIndex.length - 1 ? v.toFixed(2).replace('.', ',') : ''),
        textposition: 'top right',
        line: { color: COLORS.positive, width: 4, shape: 'spline' },
        marker: { size: 8, color: COLORS.bg, line: { color: COLORS.positive, width: 2 } },
        customdata: roles.JEFE,
        hovertemplate: '<b>Jefes · %{x}</b><br>Índice: %{y:.2f}<br>%{customdata:,.0f} personas<extra></extra>'
      },
      {
        type: 'scatter', mode: 'lines+markers+text', name: 'Dependientes',
        x: DATA.meta.monthLabels, y: depIndex,
        text: depIndex.map((v, i) => i === depIndex.length - 1 ? v.toFixed(2).replace('.', ',') : ''),
        textposition: 'bottom right',
        line: { color: COLORS.negative, width: 4, shape: 'spline' },
        marker: { size: 8, color: COLORS.bg, line: { color: COLORS.negative, width: 2 } },
        customdata: roles.DEPENDIENTE,
        hovertemplate: '<b>Dependientes · %{x}</b><br>Índice: %{y:.2f}<br>%{customdata:,.0f} personas<extra></extra>'
      }
    ];

    await Plotly.react('rolesTrend', traces, layout({
      showlegend: true,
      legend: { orientation: 'h', x: 0, y: 1.12, font: { size: 10, color: COLORS.muted } },
      margin: { l: 58, r: 35, t: 40, b: 48 },
      yaxis: {
        range: axisRange(all, .22),
        title: { text: 'Índice enero = 100', font: { size: 11, color: COLORS.muted } },
        gridcolor: COLORS.grid,
        zeroline: false
      },
      xaxis: { fixedrange: true, gridcolor: 'rgba(0,0,0,0)' },
      annotations: [{
        xref: 'paper', yref: 'paper', x: .02, y: .02,
        text: `Dependientes por jefe: ${ratioJan.toFixed(3).replace('.', ',')} → ${ratioJul.toFixed(3).replace('.', ',')}`,
        showarrow: false, font: { size: 10, color: COLORS.teal },
        bgcolor: 'rgba(6,17,29,.8)', borderpad: 5
      }]
    }), config);
  }

  async function renderWaterfall() {
    const scope = document.getElementById('compositionScope').value;
    const mode = document.getElementById('waterfallMode').value;
    const relations = totalRelationSeries(scope);
    const totalJan = monthlyForScope(scope)[0];
    const rows = relations.map(item => {
      const jan = item.monthly[0];
      const jul = item.monthly.at(-1);
      const change = jul - jan;
      return {
        name: item.name,
        value: mode === 'pct' ? change / totalJan * 100 : change,
        raw: change,
        jan
      };
    }).sort((a, b) => a.value - b.value);
    const total = rows.reduce((sum, row) => sum + row.value, 0);
    const x = [...rows.map(r => r.name), 'Cambio neto'];
    const y = [...rows.map(r => r.value), total];
    const measures = [...rows.map(() => 'relative'), 'total'];
    const customdata = [...rows.map(r => [r.raw, r.jan]), [rows.reduce((s, r) => s + r.raw, 0), totalJan]];

    await Plotly.react('relationWaterfall', [{
      type: 'waterfall',
      orientation: 'v',
      x, y, measure: measures,
      customdata,
      connector: { line: { color: 'rgba(159,181,199,.35)', width: 1 } },
      increasing: { marker: { color: COLORS.positive } },
      decreasing: { marker: { color: COLORS.negative } },
      totals: { marker: { color: COLORS.cyan } },
      text: y.map((value, i) => i === y.length - 1 || Math.abs(value) > Math.abs(total) * .08
        ? (mode === 'pct' ? `${value > 0 ? '+' : ''}${value.toFixed(2)}%` : fmt.signed(value))
        : ''),
      textposition: 'outside',
      cliponaxis: false,
      hovertemplate: mode === 'pct'
        ? '<b>%{x}</b><br>Contribución: %{y:+.3f} pp<br>Cambio: %{customdata[0]:+,.0f} personas<extra></extra>'
        : '<b>%{x}</b><br>%{y:+,.0f} personas<extra></extra>'
    }], layout({
      margin: { l: 66, r: 22, t: 20, b: 110 },
      xaxis: { tickangle: -50, tickfont: { size: 8 }, gridcolor: 'rgba(0,0,0,0)' },
      yaxis: {
        range: axisRange(y, .28, true),
        title: { text: mode === 'pct' ? 'Puntos porcentuales del total inicial' : 'Personas', font: { size: 10, color: COLORS.muted } },
        tickformat: mode === 'pct' ? '.2f' : ',.0f',
        ticksuffix: mode === 'pct' ? '%' : '',
        zeroline: true,
        zerolinecolor: 'rgba(255,255,255,.5)',
        gridcolor: COLORS.grid
      },
      annotations: [{
        xref: 'paper', yref: 'paper', x: 1, y: 1.08,
        text: scopeName(scope), showarrow: false,
        font: { size: 10, color: COLORS.cyan }
      }]
    }), config);
  }

  function renderAll() {
    renderRoles();
    renderWaterfall();
  }

  SSCCharts.initComposition = () => {
    if (initialized) return;
    initialized = true;
    const scope = document.getElementById('compositionScope');
    provinceOptions(scope, true, false);
    scope.value = 'NATIONAL';
    scope.addEventListener('change', renderAll);
    document.getElementById('waterfallMode').addEventListener('change', renderWaterfall);
    window.SSCApp?.onProvinceChange(key => {
      scope.value = key;
      renderAll();
    });
    renderAll();
  };

  SSCCharts.resizeComposition = () => {
    ['rolesTrend', 'relationWaterfall'].forEach(id => {
      const el = document.getElementById(id);
      if (el?.data) Plotly.Plots.resize(el);
    });
  };
})();
