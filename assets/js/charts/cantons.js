
(() => {
  window.SSCCharts = window.SSCCharts || {};
  const { DATA, COLORS, fmt, normalize, layout, config, axisRange, provinceOptions } = window.SSCUtils;
  let initialized = false;
  let clickBound = false;
  let searchTimer = null;

  function filteredCantons() {
    const province = document.getElementById('cantonProvince').value;
    return province === 'ALL'
      ? DATA.cantons
      : DATA.cantons.filter(c => c.provinceKey === province);
  }

  function metricValue(canton) {
    return document.getElementById('cantonMetric').value === 'pct' ? canton.pct : canton.change;
  }

  function selectedExtremes(rows, n) {
    const sorted = rows
      .filter(row => Number.isFinite(metricValue(row)))
      .slice()
      .sort((a, b) => metricValue(a) - metricValue(b));
    const negative = sorted.filter(row => metricValue(row) < 0).slice(0, n);
    const positive = sorted.filter(row => metricValue(row) > 0).slice(-n);
    const flat = sorted.filter(row => metricValue(row) === 0).slice(0, Math.min(3, n));
    return [...negative, ...flat, ...positive];
  }

  async function renderChart() {
    const rows = filteredCantons();
    const n = Number(document.getElementById('cantonCount').value);
    const metric = document.getElementById('cantonMetric').value;
    const selected = selectedExtremes(rows, n);
    const x = selected.map(metricValue);
    const y = selected.map(row => `${row.name}<br><span style="font-size:8px;color:#9fb5c7">${row.province}</span>`);
    const maxAbs = Math.max(1, ...x.map(v => Math.abs(v)));
    const label = metric === 'pct'
      ? x.map(value => `${value > 0 ? '+' : ''}${value.toFixed(2)}%`)
      : x.map(fmt.signed);

    const trace = {
      type: 'bar',
      orientation: 'h',
      x, y,
      customdata: selected.map(row => [row.provinceKey, row.rawName, row.name, row.province]),
      marker: {
        color: x.map(value => value < 0 ? COLORS.negative : value > 0 ? COLORS.positive : COLORS.muted),
        line: { color: 'rgba(238,247,255,.18)', width: 1 }
      },
      text: label,
      textposition: 'outside',
      cliponaxis: false,
      hovertemplate: metric === 'pct'
        ? '<b>%{customdata[2]} · %{customdata[3]}</b><br>%{x:+.2f}%<extra></extra>'
        : '<b>%{customdata[2]} · %{customdata[3]}</b><br>%{x:+,.0f} personas<extra></extra>'
    };

    const target = document.getElementById('cantonExtremes');
    await Plotly.react(target, [trace], layout({
      margin: { l: 152, r: 65, t: 18, b: 48 },
      xaxis: {
        range: [-maxAbs * 1.22, maxAbs * 1.22],
        tickformat: metric === 'pct' ? '.1f' : ',.0f',
        ticksuffix: metric === 'pct' ? '%' : '',
        zeroline: true,
        zerolinewidth: 2,
        zerolinecolor: 'rgba(238,247,255,.58)',
        gridcolor: COLORS.grid,
        title: { text: metric === 'pct' ? 'Variación enero–julio (%)' : 'Cambio enero–julio (personas)', font: { size: 10, color: COLORS.muted } }
      },
      yaxis: { gridcolor: 'rgba(0,0,0,0)', tickfont: { size: 9 }, automargin: true }
    }), config);

    document.getElementById('cantonChartSubtitle').textContent =
      `${rows.length} cantones · ${metric === 'pct' ? 'porcentaje' : 'personas'} · barras centradas en cero`;

    if (!clickBound) {
      target.on('plotly_click', event => {
        const custom = event?.points?.[0]?.customdata;
        if (!custom) return;
        const canton = DATA.cantons.find(c => c.provinceKey === custom[0] && c.rawName === custom[1]);
        if (canton) showCanton(canton);
      });
      clickBound = true;
    }
  }

  async function showCanton(canton) {
    const container = document.getElementById('cantonResult');
    container.querySelector('h3').textContent = `${canton.name} · ${canton.province}`;
    const strongs = container.querySelectorAll('.detail-kpis strong');
    strongs[0].textContent = fmt.number(canton.jan);
    strongs[1].textContent = fmt.number(canton.jul);
    strongs[2].textContent = `${fmt.signed(canton.change)} · ${fmt.pct(canton.pct)}`;
    strongs[2].className = canton.change < 0 ? 'negative' : canton.change > 0 ? 'positive' : '';

    await Plotly.react('cantonTrend', [{
      type: 'scatter',
      mode: 'lines+markers+text',
      x: DATA.meta.monthLabels,
      y: canton.monthly,
      text: canton.monthly.map((v, i) => i === 0 || i === canton.monthly.length - 1 ? fmt.number(v) : ''),
      textposition: ['top left', 'top center', 'top center', 'top center', 'top center', 'top center', 'top right'],
      line: { color: canton.change < 0 ? COLORS.negative : COLORS.positive, width: 3, shape: 'spline' },
      marker: { size: 6, color: COLORS.bg, line: { color: canton.change < 0 ? COLORS.negative : COLORS.positive, width: 2 } },
      hovertemplate: '<b>%{x}</b><br>%{y:,.0f} personas<extra></extra>'
    }], layout({
      margin: { l: 48, r: 20, t: 15, b: 35 },
      xaxis: { fixedrange: true, gridcolor: 'rgba(0,0,0,0)', tickfont: { size: 9 } },
      yaxis: { fixedrange: true, range: axisRange(canton.monthly, .2), tickformat: ',.0f', tickfont: { size: 9 }, gridcolor: COLORS.grid }
    }), { ...config, displayModeBar: false });
  }

  function searchCanton() {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      const query = normalize(document.getElementById('cantonSearch').value);
      if (query.length < 2) return;
      const province = document.getElementById('cantonProvince').value;
      let pool = province === 'ALL' ? DATA.cantons : DATA.cantons.filter(c => c.provinceKey === province);
      const exact = pool.find(c => normalize(c.name) === query);
      const match = exact || pool.find(c => normalize(c.name).includes(query));
      if (match) showCanton(match);
    }, 180);
  }

  SSCCharts.initCantons = () => {
    if (initialized) return;
    initialized = true;
    const province = document.getElementById('cantonProvince');
    provinceOptions(province, false, true);
    province.value = 'ALL';
    province.addEventListener('change', renderChart);
    document.getElementById('cantonMetric').addEventListener('change', renderChart);
    document.getElementById('cantonCount').addEventListener('change', renderChart);
    document.getElementById('cantonSearch').addEventListener('input', searchCanton);
    document.getElementById('cantonSearch').addEventListener('keydown', event => {
      if (event.key === 'Enter') searchCanton();
    });
    window.SSCApp?.onProvinceChange(key => {
      province.value = key;
      renderChart();
      const rows = DATA.cantons.filter(c => c.provinceKey === key);
      const strongest = rows.slice().sort((a, b) => Math.abs(b.change) - Math.abs(a.change))[0];
      if (strongest) showCanton(strongest);
    });
    renderChart();
    showCanton(DATA.facts.topCantonLoss);
  };

  SSCCharts.resizeCantons = () => {
    ['cantonExtremes', 'cantonTrend'].forEach(id => {
      const el = document.getElementById(id);
      if (el?.data) Plotly.Plots.resize(el);
    });
  };
})();
