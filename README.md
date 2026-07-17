# Entre cobertura y sostenibilidad — SSC 2021

Web narrativa interactiva con scroll horizontal para analizar la evolución de la población protegida por el Seguro Social Campesino de Ecuador entre enero y julio de 2021.

## Integrantes

- Isaac Zacharias
- Renato Capa
- Andy Pasmiño

## Institución y asignatura

- Universidad Laica Eloy Alfaro de Manabí
- Carrera de Ingeniería de Software
- IS-604 Visualización de Datos
- Docente: Legarda Albiño Anthony Christopher, Mgs.
- Período académico: 2026-1
- Categoría A: Web interactiva con scroll horizontal

## Ejecución

### Opción 1: servidor local recomendado

Desde la carpeta del proyecto:

```bash
python -m http.server 8000
```

Abrir en el navegador:

```text
http://localhost:8000
```

### Opción 2: publicación

La carpeta puede publicarse directamente en Vercel, Netlify, GitHub Pages o cualquier servidor estático. No requiere compilación ni dependencias de Node.js.

## Navegación

- Rueda del mouse o gesto horizontal.
- Flechas izquierda/derecha.
- Botones de navegación superiores.
- Índice desplegable.
- Puntos de navegación inferiores.
- En dispositivos táctiles, deslizar horizontalmente.

## Interacciones implementadas

1. Tendencia nacional con tres vistas: total con escala ampliada, índice enero = 100 y cambio acumulado.
2. Barras de variación mensual centradas en cero.
3. Mapa coroplético de Ecuador con selector de métrica y mes.
4. Clic en una provincia para actualizar tendencia, género y cantones.
5. Burbuja tamaño–cambio con eje de cobertura logarítmico.
6. Heatmap provincial de variaciones mensuales.
7. Comparación indexada de jefes y dependientes.
8. Waterfall de contribución de las relaciones familiares.
9. Barras divergentes de género por relación.
10. Sankey género → grupo de rol → relación.
11. Explorador cantonal con provincia, métrica, cantidad de extremos y búsqueda.
12. Sincronización de la provincia seleccionada entre varias visualizaciones.

## Decisiones para hacer visibles las diferencias

- Escalas verticales ajustadas al rango observado en las series temporales.
- Escalas divergentes centradas en cero para aumentos y descensos.
- Vista indexada con enero = 100 para comparar magnitudes distintas.
- Eje logarítmico en la matriz provincial para evitar que las provincias grandes oculten a las pequeñas.
- Etiquetas de cambio absoluto y porcentual.
- Colores consistentes: rosa para descensos y verde para aumentos.
- Rankings de extremos para provincias y cantones.

## Estructura

```text
TA2_SSC_CategoriaA/
├── index.html
├── README.md
├── README.txt
├── assets/
│   ├── css/
│   │   └── styles.css
│   ├── img/
│   └── js/
│       ├── main.js
│       ├── utils.js
│       └── charts/
│           ├── trend.js
│           ├── map.js
│           ├── territory.js
│           ├── composition.js
│           ├── gender.js
│           └── cantons.js
├── data/
│   ├── data.js
│   ├── ssc_aggregates.json
│   └── ssc_ase_2021_julio1.csv
└── docs/
    ├── hallazgos_y_ubicacion.md
    └── guion_video.md
```

## Librerías y recursos externos

- Plotly.js 2.35.2: gráficos interactivos.
- GSAP 3.12.5: animaciones de entrada y contadores.
- GeoJSON provincial: repositorio `pabl-o-ce/Ecuador-geoJSON`, licencia MIT.
- Tipografía: pila de fuentes del sistema, sin archivos de fuentes externos.

Las librerías se cargan desde CDN. La cartografía se solicita desde GitHub Raw al abrir el mapa. El resto de los datos está incluido localmente en `data/data.js`, por lo que no requiere una API.

## Fuente y alcance

Fuente: `data/ssc_ase_2021_julio1.csv`.

El dataset contiene conteos agregados por zona, provincia, cantón, género, relación familiar y mes. La web describe cambios de volumen y composición; no permite identificar personas ni demostrar causas.

## Hallazgos principales

- La cobertura bajó de 1.080.151 a 1.061.562 personas: −18.589 (−1,72 %).
- Las seis transiciones mensuales fueron negativas; la mayor caída fue febrero–marzo: −4.920.
- 22 de 24 provincias disminuyeron.
- Los Ríos aumentó 1.691 y Pichincha 295; Manabí disminuyó 6.157.
- Los jefes aumentaron 2.371, mientras los dependientes disminuyeron 20.960.
- Las mujeres representaron 53,37 % de los registros de julio.
- 181 pares provincia–cantón disminuyeron, 30 aumentaron y 3 no cambiaron.
- Babahoyo registró el mayor aumento cantonal (+951) y El Carmen la mayor disminución (−962).

## Compatibilidad

Probado para navegadores modernos con soporte de JavaScript, CSS Grid, IntersectionObserver y Fetch API. Para asegurar la carga del mapa y de las librerías CDN se requiere conexión a Internet.
