
(() => {
  window.SSCCharts = window.SSCCharts || {};
  const { DATA, COLORS, fmt, layout, config } = window.SSCUtils;
  let initialized = false;
  let bubbleBound = false;
  let heatBound = false;

  function selectedProvince() {
    return window.SSCApp?.state?.province || 'MANABI';
  }

  async function renderBubble() {
    const selected = selectedProvince();
    const rows = DATA.provinceSummary;
    const sizes = rows.map(r => Math.max(9, Math.sqrt(r.jul) / 2.4));
    const texts = rows.map(r =>
      r.key === selected || ['MANABI', 'LOS RIOS', 'PICHINCHA', 'GALAPAGOS'].includes(r.key) ? r.name : ''
    );
    const trace = {
      type: 'scatter',
      mode: 'markers+text',
      x: rows.map(r => r.jan),
      y: rows.map(r => r.pct),
      text: texts,
      textposition: 'top center',
      textfont: { size: 9, color: COLORS.text },
      customdata: rows.map(r => [r.key, r.name, r.change, r.jul, r.shareJul]),
      marker: {
        size: sizes,
        sizemode: 'diameter',
        color: rows.map(r => r.change < 0 ? COLORS.negative : COLORS.positive),
        opacity: rows.map(r => r.key === selected ? 1 : .68),
        line: {
          color: rows.map(r => r.key === selected ? COLORS.text : 'rgba(238,247,255,.3)'),
          width: rows.map(r => r.key === selected ? 3 : 1)
        }
      },
      hovertemplate:
        '<b>%{customdata[1]}</b><br>' +
        'Enero: %{x:,.0f}<br>' +
        'Julio: %{customdata[3]:,.0f}<br>' +
        'Cambio: %{customdata[2]:+,.0f}<br>' +
        'Variación: %{y:+.2f}%<br>' +
        'Participación julio: %{customdata[4]:.2f}%<extra></extra>'
    };
    const target = document.getElementById('provinceBubble');
    await Plotly.react(target, [trace], layout({
      margin: { l: 62, r: 24, t: 20, b: 55 },
      xaxis: {
        type: 'log',
        title: { text: 'Cobertura en enero · escala logarítmica', font: { size: 11, color: COLORS.muted } },
        tickformat: ',.0s',
        gridcolor: COLORS.grid
      },
      yaxis: {
        title: { text: 'Variación enero–julio (%)', font: { size: 11, color: COLORS.muted } },
        ticksuffix: '%',
        zeroline: true,
        zerolinewidth: 2,
        zerolinecolor: 'rgba(238,247,255,.55)',
        gridcolor: COLORS.grid
      },
      annotations: [{
        xref: 'paper', yref: 'paper', x: .02, y: .98,
        text: 'Verde = crecimiento · Rosa = descenso',
        showarrow: false, font: { size: 10, color: COLORS.muted },
        bgcolor: 'rgba(6,17,29,.72)', borderpad: 5
      }]
    }), config);
    if (!bubbleBound) {
      target.on('plotly_click', event => {
        const key = event?.points?.[0]?.customdata?.[0];
        if (key) window.SSCApp?.selectProvince(key, 'bubble');
      });
      bubbleBound = true;
    }
  }

  function heatRows() {
    return DATA.provinceSummary
      .slice()
      .sort((a, b) => a.change - b.change);
  }

  async function renderHeatmap() {
    const mode = document.getElementById('heatMetric').value;
    const rows = heatRows();
    const z = rows.map(row => {
      const values = DATA.provinces[row.key].monthly;
      return values.slice(1).map((value, i) => {
        const previous = values[i];
        const change = value - previous;
        return mode === 'pct' ? (previous ? change / previous * 100 : 0) : change;
      });
    });
    const flat = z.flat();
    const maxAbs = Math.max(1, ...flat.map(v => Math.abs(v)));
    const selected = selectedProvince();
    const yLabels = rows.map(r => r.key === selected ? `● ${r.name}` : r.name);
    const trace = {
      type: 'heatmap',
      x: DATA.meta.monthLabels.slice(1),
      y: yLabels,
      z,
      zmin: -maxAbs,
      zmax: maxAbs,
      zmid: 0,
      colorscale: [[0, '#be123c'], [.26, '#fb7185'], [.49, '#26394b'], [.51, '#26394b'], [.74, '#2dd4bf'], [1, '#047857']],
      colorbar: {
        thickness: 11, len: .78, outlinewidth: 0,
        title: { text: mode === 'pct' ? '%' : 'Personas', side: 'right' },
        tickfont: { size: 9, color: COLORS.muted }
      },
      customdata: rows.map(r => DATA.meta.monthLabels.slice(1).map(() => [r.key, r.name])),
      hovertemplate: mode === 'pct'
        ? '<b>%{customdata[1]}</b><br>%{x}: %{z:+.2f}%<extra></extra>'
        : '<b>%{customdata[1]}</b><br>%{x}: %{z:+,.0f} personas<extra></extra>'
    };
    const target = document.getElementById('provinceHeatmap');
    await Plotly.react(target, [trace], layout({
      margin: { l: 150, r: 58, t: 14, b: 45 },
      xaxis: { side: 'bottom', gridcolor: 'rgba(0,0,0,0)', tickfont: { size: 10 } },
      yaxis: { gridcolor: 'rgba(0,0,0,0)', tickfont: { size: 8.5 }, autorange: true }
    }), config);
    if (!heatBound) {
      target.on('plotly_click', event => {
        const key = event?.points?.[0]?.customdata?.[0];
        if (key) window.SSCApp?.selectProvince(key, 'heatmap');
      });
      heatBound = true;
    }
  }

  SSCCharts.initTerritory = () => {
    if (initialized) return;
    initialized = true;
    document.getElementById('heatMetric').addEventListener('change', renderHeatmap);
    window.SSCApp?.onProvinceChange(() => {
      renderBubble();
      renderHeatmap();
    });
    renderBubble();
    renderHeatmap();
  };

  SSCCharts.resizeTerritory = () => {
    ['provinceBubble', 'provinceHeatmap'].forEach(id => {
      const el = document.getElementById(id);
      if (el?.data) Plotly.Plots.resize(el);
    });
  };
})();
