# Hallazgos encontrados y ubicación dentro de la web

## Ruta narrativa

| Panel | Sección | Hallazgo o función | Visualización e interacción |
|---|---|---|---|
| 1 | Portada | Presentación del tema y KPIs principales | Contadores animados |
| 2 | Contexto | Estructura y alcance del dataset | Tarjetas de perfil y granularidad |
| 3 | Objetivos | Cuatro objetivos medibles | Ruta visual de lectura |
| 4 | Hallazgo 1 | Descenso nacional persistente | Línea animada con 3 modos + barras mensuales |
| 5 | Hallazgo 2 | Cambio territorial desigual | Mapa coroplético clicable + detalle provincial |
| 6 | Explorador territorial | Tamaño, concentración y dirección del cambio | Bubble chart + heatmap sincronizados |
| 7 | Hallazgo 3 | Jefes crecen y dependientes disminuyen | Serie indexada + waterfall |
| 8 | Hallazgo 4 | Mayoría femenina con roles asimétricos | Barras divergentes + Sankey |
| 9 | Hallazgo 5 | Contrastes cantonales | Ranking de extremos + buscador + tendencia |
| 10 | Conclusiones | Respuesta a los cuatro objetivos | Tarjetas de síntesis |
| 11 | Recomendaciones | Acciones y mejoras futuras | Tarjetas accionables |
| 12 | Créditos | Institución, integrantes, herramientas y fuentes | Ficha metodológica |

## Hallazgo 1 — La cobertura bajó en cada transición mensual

**Ubicación:** panel 4.

- Enero: 1.080.151 personas.
- Julio: 1.061.562 personas.
- Cambio acumulado: −18.589.
- Variación: −1,72 %.
- Cambios mensuales: −2.953, −4.920, −2.055, −3.949, −2.212 y −2.500.
- La mayor caída ocurrió entre febrero y marzo: −4.920.

**Gráficos:**

1. Línea nacional con tres modos:
   - total con escala ampliada;
   - índice con enero = 100;
   - cambio acumulado.
2. Barras mensuales con eje centrado en cero.

**Por qué la diferencia se ve mejor:** el eje de la línea no empieza en cero, sino que se ajusta al rango real. La vista indexada permite leer cambios pequeños con claridad.

## Hallazgo 2 — El descenso fue nacional, pero no uniforme

**Ubicación:** panel 5.

- 22 provincias disminuyeron.
- 2 provincias aumentaron.
- Los Ríos: +1.691 (+1,90 %).
- Pichincha: +295 (+0,80 %).
- Manabí: −6.157 (mayor pérdida absoluta).
- Guayas: −2.653.
- Loja: −1.736.
- Galápagos presentó la mayor reducción porcentual: aproximadamente −5,56 %, aunque con un volumen pequeño.

**Gráficos:**

1. Mapa coroplético provincial.
2. Selector de:
   - cambio absoluto;
   - cambio porcentual;
   - cobertura total;
   - mes.
3. Al hacer clic en una provincia se actualizan:
   - tendencia mensual;
   - composición por género;
   - cantones con mayores aumentos y descensos.

**Por qué la diferencia se ve mejor:** para el cambio se usa una escala divergente centrada en cero. El rosa representa descenso y el verde crecimiento.

## Explorador territorial — La concentración no equivale a crecimiento

**Ubicación:** panel 6.

- Manabí concentra 29,11 % de la cobertura de julio.
- Manabí, Guayas y Los Ríos concentran 49,76 %.
- Una provincia puede ser grande y disminuir, o pequeña y crecer.

**Gráficos:**

1. Bubble chart:
   - eje X: cobertura de enero;
   - eje Y: variación porcentual enero–julio;
   - tamaño: cobertura de julio;
   - color: crecimiento o descenso.
2. Heatmap:
   - filas: provincias;
   - columnas: febrero–julio;
   - color: variación mensual absoluta o porcentual.

**Por qué la diferencia se ve mejor:** el eje X del bubble chart es logarítmico, evitando que Manabí y Guayas oculten a provincias pequeñas.

## Hallazgo 3 — Más jefes cotizantes, menos dependientes

**Ubicación:** panel 7.

- Jefes cotizantes:
  - enero: 440.141;
  - julio: 442.512;
  - cambio: +2.371 (+0,54 %).
- Dependientes:
  - enero: 640.010;
  - julio: 619.050;
  - cambio: −20.960 (−3,27 %).
- Razón dependientes por jefe:
  - enero: 1,454;
  - julio: 1,399.

**Relaciones que más explican la caída:**

- Hijo/a: −12.462.
- Esposo/a: −3.609.
- Conviviente: −2.399.
- Nieto/a: −1.430.
- Jefe: +2.371, compensando parcialmente la caída.

**Gráficos:**

1. Línea indexada enero = 100 para jefes y dependientes.
2. Waterfall de contribución por relación.
3. Selector nacional o provincial.
4. Selector de personas o contribución porcentual.

**Por qué la diferencia se ve mejor:** la indexación permite comparar dos grupos con magnitudes iniciales distintas.

## Hallazgo 4 — Mayoría femenina con roles muy asimétricos

**Ubicación:** panel 8.

- Mujeres en julio: 566.594.
- Participación femenina total: 53,37 %.
- Participación femenina entre convivientes: 97,84 %.
- Participación femenina entre esposos/as: 96,86 %.
- Participación femenina entre jefes: 39,25 %.
- Participación femenina en la categoría padre: 0,63 %.

**Gráficos:**

1. Barras divergentes por relación:
   - mujeres a la izquierda;
   - hombres a la derecha;
   - vista en porcentaje o conteo.
2. Sankey:
   - género;
   - grupo de rol;
   - relación familiar.
3. Filtros por mes y provincia.

**Por qué la diferencia se ve mejor:** la composición se muestra alrededor de un eje central, de modo que la asimetría se identifica visualmente.

## Hallazgo 5 — El cantón revela contrastes ocultos por el promedio provincial

**Ubicación:** panel 9.

- 181 pares provincia–cantón disminuyeron.
- 30 aumentaron.
- 3 no cambiaron.
- Babahoyo: +951, mayor aumento.
- El Carmen: −962, mayor descenso.
- Portoviejo: −843.
- Santa Elena: −572.
- Vinces: +579.

**Gráficos e interacciones:**

1. Barras divergentes de extremos.
2. Selector de provincia.
3. Selector de cambio absoluto o porcentual.
4. Selector de cantidad de extremos.
5. Buscador de cantón.
6. Clic en una barra para ver la serie mensual.

**Por qué la diferencia se ve mejor:** el ranking muestra simultáneamente los extremos positivos y negativos alrededor de cero, sin mezclar el tamaño total con la variación.

## Conclusión narrativa

La reducción nacional fue moderada, pero consistente. La estructura interna muestra que el núcleo cotizante creció mientras la población dependiente disminuyó. Territorialmente, la caída fue generalizada, aunque Los Ríos y Pichincha siguieron una trayectoria opuesta. El nivel cantonal identifica focos que los promedios provinciales ocultan.
