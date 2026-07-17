
(() => {
  window.SSCCharts = window.SSCCharts || {};
  const { DATA, COLORS, fmt, layout, config, provinceOptions, monthOptions, relationsForScope } = window.SSCUtils;
  let initialized = false;

  const roleGroups = {
    'JEFE': 'Jefatura',
    'CONVIVIENTE': 'Pareja',
    'ESPOSO(A)': 'Pareja',
    'HIJO (A)': 'Descendencia',
    'ENTENADO (A)': 'Descendencia',
    'NIETO': 'Descendencia',
    'MADRE': 'Ascendencia',
    'PADRE': 'Ascendencia',
    'ABUELO (A)': 'Ascendencia',
    'SUEGRO (A)': 'Ascendencia'
  };
  const groupOrder = ['Jefatura', 'Pareja', 'Descendencia', 'Ascendencia', 'Otros'];

  function relationRows(scope, month) {
    const source = relationsForScope(scope);
    return Object.entries(source).map(([name, byGender]) => {
      const female = byGender.FEMENINO?.[month] || 0;
      const male = byGender.MASCULINO?.[month] || 0;
      return {
        name,
        female,
        male,
        total: female + male,
        femaleShare: female + male ? female / (female + male) * 100 : 0,
        maleShare: female + male ? male / (female + male) * 100 : 0,
        group: roleGroups[name] || 'Otros'
      };
    }).filter(row => row.total > 0);
  }

  async function renderDiverging() {
    const scope = document.getElementById('genderScope').value;
    const month = Number(document.getElementById('genderMonth').value);
    const mode = document.getElementById('genderMode').value;
    let rows = relationRows(scope, month);
    rows = rows.sort((a, b) => {
      if (mode === 'share') return a.femaleShare - b.femaleShare;
      return a.total - b.total;
    });

    const femaleX = rows.map(r => mode === 'share' ? -r.femaleShare : -r.female);
    const maleX = rows.map(r => mode === 'share' ? r.maleShare : r.male);
    const maxAbs = Math.max(1, ...femaleX.map(Math.abs), ...maleX.map(Math.abs));
    const tickVals = [-maxAbs, -maxAbs / 2, 0, maxAbs / 2, maxAbs];
    const tickText = tickVals.map(v => mode === 'share'
      ? `${Math.abs(v).toFixed(0)}%`
      : fmt.compact(Math.abs(v)));

    const traces = [
      {
        type: 'bar', orientation: 'h', name: 'Mujeres',
        y: rows.map(r => r.name), x: femaleX,
        marker: { color: COLORS.purple },
        customdata: rows.map(r => [r.female, r.femaleShare]),
        hovertemplate: '<b>%{y} · Mujeres</b><br>%{customdata[0]:,.0f} registros<br>%{customdata[1]:.2f}% de la relación<extra></extra>'
      },
      {
        type: 'bar', orientation: 'h', name: 'Hombres',
        y: rows.map(r => r.name), x: maleX,
        marker: { color: COLORS.teal },
        customdata: rows.map(r => [r.male, r.maleShare]),
        hovertemplate: '<b>%{y} · Hombres</b><br>%{customdata[0]:,.0f} registros<br>%{customdata[1]:.2f}% de la relación<extra></extra>'
      }
    ];

    await Plotly.react('genderDiverging', traces, layout({
      barmode: 'relative',
      showlegend: true,
      legend: { orientation: 'h', x: 0, y: 1.11, font: { size: 10, color: COLORS.muted } },
      margin: { l: 112, r: 24, t: 38, b: 45 },
      xaxis: {
        range: [-maxAbs * 1.08, maxAbs * 1.08],
        tickvals: tickVals,
        ticktext: tickText,
        zeroline: true,
        zerolinewidth: 2,
        zerolinecolor: 'rgba(238,247,255,.55)',
        gridcolor: COLORS.grid,
        title: { text: mode === 'share' ? 'Participación dentro de cada relación' : 'Registros', font: { size: 10, color: COLORS.muted } }
      },
      yaxis: { gridcolor: 'rgba(0,0,0,0)', tickfont: { size: 8.5 }, automargin: true }
    }), config);
  }

  async function renderSankey() {
    const scope = document.getElementById('genderScope').value;
    const month = Number(document.getElementById('genderMonth').value);
    const rows = relationRows(scope, month);

    const labels = ['Mujeres', 'Hombres', ...groupOrder, ...rows.map(r => r.name)];
    const colors = [
      COLORS.purple, COLORS.teal,
      COLORS.cyan, COLORS.orange, COLORS.positive, COLORS.negative, '#64748b',
      ...rows.map(row => {
        const map = { 'Jefatura': COLORS.cyan, 'Pareja': COLORS.orange, 'Descendencia': COLORS.positive, 'Ascendencia': COLORS.negative, 'Otros': '#64748b' };
        return map[row.group];
      })
    ];
    const groupStart = 2;
    const relationStart = 2 + groupOrder.length;
    const source = [];
    const target = [];
    const value = [];
    const linkColor = [];
    const hover = [];

    rows.forEach((row, index) => {
      const groupIndex = groupStart + groupOrder.indexOf(row.group);
      const relationIndex = relationStart + index;
      if (row.female > 0) {
        source.push(0); target.push(groupIndex); value.push(row.female);
        linkColor.push('rgba(167,139,250,.34)');
        hover.push(`Mujeres → ${row.group}: ${fmt.number(row.female)}`);
      }
      if (row.male > 0) {
        source.push(1); target.push(groupIndex); value.push(row.male);
        linkColor.push('rgba(45,212,191,.30)');
        hover.push(`Hombres → ${row.group}: ${fmt.number(row.male)}`);
      }
      source.push(groupIndex); target.push(relationIndex); value.push(row.total);
      linkColor.push('rgba(56,189,248,.18)');
      hover.push(`${row.group} → ${row.name}: ${fmt.number(row.total)}`);
    });

    await Plotly.react('compositionSankey', [{
      type: 'sankey',
      arrangement: 'snap',
      orientation: 'h',
      node: {
        label: labels,
        color: colors,
        pad: 10,
        thickness: 12,
        line: { color: 'rgba(238,247,255,.22)', width: .5 },
        hovertemplate: '<b>%{label}</b><br>%{value:,.0f} registros<extra></extra>'
      },
      link: {
        source, target, value,
        color: linkColor,
        customdata: hover,
        hovertemplate: '%{customdata}<extra></extra>'
      }
    }], layout({
      margin: { l: 10, r: 10, t: 14, b: 10 },
      font: { size: 8.5, color: COLORS.text }
    }), config);
  }

  function renderAll() {
    renderDiverging();
    renderSankey();
  }

  SSCCharts.initGender = () => {
    if (initialized) return;
    initialized = true;
    const scope = document.getElementById('genderScope');
    provinceOptions(scope, true, false);
    scope.value = 'NATIONAL';
    monthOptions(document.getElementById('genderMonth'));
    scope.addEventListener('change', renderAll);
    document.getElementById('genderMonth').addEventListener('change', renderAll);
    document.getElementById('genderMode').addEventListener('change', renderDiverging);
    window.SSCApp?.onProvinceChange(key => {
      scope.value = key;
      renderAll();
    });
    renderAll();
  };

  SSCCharts.resizeGender = () => {
    ['genderDiverging', 'compositionSankey'].forEach(id => {
      const el = document.getElementById(id);
      if (el?.data) Plotly.Plots.resize(el);
    });
  };
})();
