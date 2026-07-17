
(() => {
  window.SSCCharts = window.SSCCharts || {};
  const { DATA, COLORS, fmt, normalize, layout, config, axisRange, monthOptions } = window.SSCUtils;
  const GEOJSON_URLS = [
    'https://raw.githubusercontent.com/pabl-o-ce/Ecuador-geoJSON/master/geojson/provinces.geojson',
    'https://raw.githubusercontent.com/zpio/Mapa-Ecuador/main/ec-all.geo.json'
  ];
  let geojson = null;
  let initialized = false;
  let boundClick = false;

  const provinceKeys = new Set(DATA.provinceSummary.map(p => p.key));
  const normalizedToProvince = new Map(DATA.provinceSummary.map(p => [normalize(p.key), p.key]));

  function featureProvinceKey(feature) {
    const candidates = [];
    if (feature.id != null) candidates.push(feature.id);
    const props = feature.properties || {};
    Object.values(props).forEach(value => {
      if (typeof value === 'string' || typeof value === 'number') candidates.push(value);
    });
    for (const value of candidates) {
      const n = normalize(value);
      const matched = normalizedToProvince.get(n);
      if (matched) return matched;
    }
    return null;
  }

  async function loadGeoJSON() {
    if (geojson) return geojson;
    let lastError;
    for (const url of GEOJSON_URLS) {
      try {
        const response = await fetch(url, { mode: 'cors' });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const candidate = await response.json();
        if (!candidate?.features?.length) throw new Error('GeoJSON sin entidades');
        candidate.features.forEach(feature => {
          const key = featureProvinceKey(feature);
          if (key) feature.id = key;
        });
        candidate.features = candidate.features.filter(f => provinceKeys.has(f.id));
        if (candidate.features.length < 20) throw new Error('No se pudieron vincular las provincias');
        geojson = candidate;
        return geojson;
      } catch (error) {
        lastError = error;
      }
    }
    throw lastError || new Error('No fue posible cargar el GeoJSON');
  }

  function metricValues(metric, monthIndex) {
    return DATA.provinceSummary.map(summary => {
      const monthly = DATA.provinces[summary.key].monthly;
      const current = monthly[monthIndex];
      if (metric === 'total') return current;
      const change = current - monthly[0];
      if (metric === 'pct') return monthly[0] ? change / monthly[0] * 100 : 0;
      return change;
    });
  }

  function mapHover(metric) {
    if (metric === 'total') return '<b>%{customdata[0]}</b><br>%{z:,.0f} personas<extra></extra>';
    if (metric === 'pct') return '<b>%{customdata[0]}</b><br>%{z:+.2f}% desde enero<br>%{customdata[1]:+,.0f} personas<extra></extra>';
    return '<b>%{customdata[0]}</b><br>%{z:+,.0f} personas desde enero<br>%{customdata[2]:+.2f}%<extra></extra>';
  }

  async function renderMap() {
    const metric = document.getElementById('mapMetric').value;
    const monthIndex = Number(document.getElementById('mapMonth').value);
    const status = document.getElementById('mapStatus');
    status.textContent = 'Cargando límites provinciales…';
    try {
      const geo = await loadGeoJSON();
      const values = metricValues(metric, monthIndex);
      const maxAbs = Math.max(1, ...values.map(v => Math.abs(v)));
      const positiveOnly = metric === 'total';
      const trace = {
        type: 'choropleth',
        geojson: geo,
        featureidkey: 'id',
        locations: DATA.provinceSummary.map(p => p.key),
        z: values,
        customdata: DATA.provinceSummary.map(p => {
          const monthly = DATA.provinces[p.key].monthly;
          const change = monthly[monthIndex] - monthly[0];
          const pct = monthly[0] ? change / monthly[0] * 100 : 0;
          return [p.name, change, pct];
        }),
        colorscale: positiveOnly
          ? [[0, '#10283d'], [.25, '#164e63'], [.55, '#0e7490'], [.78, '#22d3ee'], [1, '#ccfbf1']]
          : [[0, '#be123c'], [.28, '#fb7185'], [.49, '#26394b'], [.51, '#26394b'], [.72, '#2dd4bf'], [1, '#047857']],
        zmin: positiveOnly ? Math.min(...values) : -maxAbs,
        zmax: positiveOnly ? Math.max(...values) : maxAbs,
        zmid: positiveOnly ? undefined : 0,
        marker: { line: { color: 'rgba(238,247,255,.72)', width: .75 } },
        colorbar: {
          title: { text: metric === 'total' ? 'Personas' : metric === 'pct' ? '%' : 'Cambio', side: 'right' },
          thickness: 12, len: .73, outlinewidth: 0,
          tickfont: { color: COLORS.muted, size: 10 }
        },
        hovertemplate: mapHover(metric)
      };
      const target = document.getElementById('provinceMap');
      await Plotly.react(target, [trace], layout({
        margin: { l: 0, r: 0, t: 0, b: 0 },
        geo: {
          fitbounds: 'locations',
          visible: false,
          bgcolor: 'rgba(0,0,0,0)',
          projection: { type: 'mercator' },
          lataxis: { range: [-5.3, 1.9] },
          lonaxis: { range: [-92.5, -74.5] }
        }
      }), { ...config, modeBarButtonsToRemove: [...config.modeBarButtonsToRemove, 'zoomInGeo', 'zoomOutGeo'] });
      if (!boundClick) {
        target.on('plotly_click', event => {
          const key = event?.points?.[0]?.location;
          if (key && DATA.provinces[key]) window.SSCApp?.selectProvince(key, 'map');
        });
        boundClick = true;
      }
      status.textContent = `${DATA.meta.monthLabels[monthIndex]} · ${metric === 'total' ? 'cobertura total' : metric === 'pct' ? 'variación porcentual desde enero' : 'cambio absoluto desde enero'}`;
    } catch (error) {
      console.error(error);
      status.textContent = 'No se cargó la cartografía; se muestra el ranking como respaldo.';
      renderMapFallback(metric, monthIndex);
    }
  }

  function renderMapFallback(metric, monthIndex) {
    const values = metricValues(metric, monthIndex);
    const rows = DATA.provinceSummary.map((p, i) => ({ ...p, value: values[i] }))
      .sort((a, b) => a.value - b.value);
    Plotly.react('provinceMap', [{
      type: 'bar', orientation: 'h',
      y: rows.map(r => r.name),
      x: rows.map(r => r.value),
      marker: { color: rows.map(r => r.value < 0 ? COLORS.negative : COLORS.positive) },
      customdata: rows.map(r => r.key),
      hovertemplate: '<b>%{y}</b><br>%{x:+,.2f}<extra></extra>'
    }], layout({
      margin: { l: 150, r: 30, t: 10, b: 40 },
      xaxis: { zeroline: true, zerolinecolor: 'rgba(255,255,255,.5)', gridcolor: COLORS.grid },
      yaxis: { gridcolor: 'rgba(0,0,0,0)', tickfont: { size: 10, color: COLORS.muted } }
    }), config);
  }

  function selectedMonthIndex() {
    return Number(document.getElementById('mapMonth')?.value ?? DATA.meta.monthLabels.length - 1);
  }

  async function renderProvinceTrend(key) {
    const p = DATA.provinces[key];
    const y = p.monthly;
    await Plotly.react('provinceTrend', [{
      type: 'scatter', mode: 'lines+markers',
      x: DATA.meta.monthLabels, y,
      line: { color: COLORS.cyan, width: 3, shape: 'spline' },
      marker: { size: 6, color: COLORS.bg, line: { color: COLORS.cyan, width: 2 } },
      hovertemplate: '<b>%{x}</b><br>%{y:,.0f} personas<extra></extra>'
    }], layout({
      margin: { l: 48, r: 12, t: 8, b: 28 },
      xaxis: { fixedrange: true, gridcolor: 'rgba(0,0,0,0)', tickfont: { size: 9 } },
      yaxis: { fixedrange: true, range: axisRange(y, .16), tickformat: ',.0f', tickfont: { size: 9 }, gridcolor: COLORS.grid }
    }), { ...config, displayModeBar: false });
  }

  async function renderProvinceGender(key) {
    const p = DATA.provinces[key];
    const month = selectedMonthIndex();
    const female = p.gender.FEMENINO?.[month] || 0;
    const male = p.gender.MASCULINO?.[month] || 0;
    await Plotly.react('provinceGender', [{
      type: 'pie',
      labels: ['Mujeres', 'Hombres'],
      values: [female, male],
      hole: .67,
      marker: { colors: [COLORS.purple, COLORS.teal], line: { color: COLORS.bg, width: 2 } },
      textinfo: 'percent',
      textfont: { size: 10 },
      hovertemplate: '<b>%{label}</b><br>%{value:,.0f}<br>%{percent}<extra></extra>'
    }], layout({
      margin: { l: 2, r: 2, t: 4, b: 4 },
      annotations: [{ text: 'Género', x: .5, y: .5, showarrow: false, font: { size: 10, color: COLORS.muted } }]
    }), { ...config, displayModeBar: false });
  }

  async function renderProvinceCantons(key) {
    const p = DATA.provinces[key];
    const month = selectedMonthIndex();
    const rows = p.cantons.map(c => ({
      name: c.name,
      value: c.monthly[month] - c.monthly[0]
    })).sort((a, b) => a.value - b.value);
    const losses = rows.filter(r => r.value < 0).slice(0, 3);
    const gains = rows.filter(r => r.value > 0).slice(-3);
    const selected = [...losses, ...gains];
    if (!selected.length) selected.push(...rows.slice(0, Math.min(6, rows.length)));
    await Plotly.react('provinceCantons', [{
      type: 'bar', orientation: 'h',
      y: selected.map(r => r.name),
      x: selected.map(r => r.value),
      marker: { color: selected.map(r => r.value < 0 ? COLORS.negative : r.value > 0 ? COLORS.positive : COLORS.muted) },
      text: selected.map(r => fmt.signed(r.value)),
      textposition: 'outside',
      cliponaxis: false,
      hovertemplate: '<b>%{y}</b><br>%{x:+,.0f}<extra></extra>'
    }], layout({
      margin: { l: 100, r: 35, t: 4, b: 28 },
      xaxis: { range: axisRange(selected.map(r => r.value), .35, true), zeroline: true, zerolinecolor: 'rgba(255,255,255,.45)', tickfont: { size: 8 }, gridcolor: COLORS.grid },
      yaxis: { gridcolor: 'rgba(0,0,0,0)', tickfont: { size: 8 } }
    }), { ...config, displayModeBar: false });
  }

  async function updateProvinceDetail(key) {
    const p = DATA.provinces[key];
    if (!p) return;
    const month = selectedMonthIndex();
    const jan = p.monthly[0];
    const current = p.monthly[month];
    const delta = current - jan;
    const pct = jan ? delta / jan * 100 : 0;
    document.getElementById('selectedProvinceName').textContent = p.name;
    const deltaEl = document.getElementById('selectedProvinceDelta');
    deltaEl.textContent = fmt.signed(delta);
    deltaEl.className = delta < 0 ? 'negative' : delta > 0 ? 'positive' : '';
    document.getElementById('provinceJan').textContent = fmt.number(jan);
    document.getElementById('provinceJul').textContent = fmt.number(current);
    const currentLabel = document.querySelector('#provinceJul')?.closest('article')?.querySelector('span');
    if (currentLabel) currentLabel.textContent = DATA.meta.monthLabels[month];
    const pctEl = document.getElementById('provincePct');
    pctEl.textContent = fmt.pct(pct);
    pctEl.className = pct < 0 ? 'negative' : pct > 0 ? 'positive' : '';
    await Promise.all([
      renderProvinceTrend(key),
      renderProvinceGender(key),
      renderProvinceCantons(key)
    ]);
  }

  SSCCharts.initMap = async () => {
    if (initialized) return;
    initialized = true;
    monthOptions(document.getElementById('mapMonth'));
    document.getElementById('mapMetric').addEventListener('change', renderMap);
    document.getElementById('mapMonth').addEventListener('change', () => {
      renderMap();
      updateProvinceDetail(window.SSCApp?.state?.province || 'MANABI');
    });
    window.SSCApp?.onProvinceChange(key => updateProvinceDetail(key));
    await Promise.all([
      renderMap(),
      updateProvinceDetail(window.SSCApp?.state?.province || 'MANABI')
    ]);
  };

  SSCCharts.refreshMapSelection = key => updateProvinceDetail(key);

  SSCCharts.resizeMap = () => {
    ['provinceMap', 'provinceTrend', 'provinceGender', 'provinceCantons'].forEach(id => {
      const el = document.getElementById(id);
      if (el?.data) Plotly.Plots.resize(el);
    });
  };
})();
