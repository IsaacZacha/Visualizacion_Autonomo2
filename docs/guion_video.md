# Guion narrado sugerido — máximo 10 minutos

Duración objetivo: 8 minutos 40 segundos.

## 00:00–00:40 · Portada y contexto — Isaac Zacharias

“Este análisis estudia cómo cambió la población protegida por el Seguro Social Campesino de Ecuador entre enero y julio de 2021. El dataset contiene 7.704 filas agregadas, 24 provincias, 214 combinaciones provincia–cantón, 18 relaciones familiares y dos géneros reportados. La pregunta central es: ¿cómo cambió la cobertura, dónde se concentró el cambio y qué estructura familiar explica la tendencia?”

## 00:40–01:15 · Objetivos — Isaac Zacharias

“Los objetivos son cuatro: medir la variación nacional; localizar los territorios que explican aumentos y descensos; descomponer la cobertura entre jefes y dependientes; y contrastar la distribución por género y relación familiar.”

## 01:15–02:10 · Hallazgo 1: descenso nacional persistente — Isaac Zacharias

“La cobertura pasó de 1.080.151 personas en enero a 1.061.562 en julio. La reducción fue de 18.589 personas, equivalente a 1,72 %. Todas las transiciones mensuales fueron negativas y la mayor caída ocurrió entre febrero y marzo, con 4.920 personas menos. El gráfico permite cambiar entre conteo, índice enero igual a 100 y cambio acumulado. La escala ampliada hace visible una diferencia que parecería pequeña si el eje empezara en cero.”

## 02:10–03:25 · Hallazgo 2: cambio territorial — Renato Capa

“El mapa muestra que 22 de 24 provincias disminuyeron. Los Ríos aumentó 1.691 personas y Pichincha 295. Manabí presentó la mayor pérdida absoluta, con 6.157 personas menos. Al hacer clic en una provincia se actualizan su tendencia, su composición por género y sus cantones extremos. La escala del mapa está centrada en cero: rosa para descensos y verde para aumentos.”

## 03:25–04:15 · Comparación territorial — Renato Capa

“Manabí concentra 29,11 % de la cobertura de julio. Manabí, Guayas y Los Ríos reúnen 49,76 %. Sin embargo, una provincia grande no necesariamente crece. El gráfico de burbujas compara el tamaño inicial con la variación porcentual, y el heatmap muestra en qué meses se produjo cada cambio. El eje logarítmico evita que las provincias grandes oculten a las pequeñas.”

## 04:15–05:30 · Hallazgo 3: jefes y dependientes — Renato Capa

“Los jefes cotizantes aumentaron en 2.371, o 0,54 %. En cambio, los dependientes disminuyeron en 20.960, o 3,27 %. La razón de dependientes por jefe bajó de 1,454 a 1,399. El waterfall muestra que la categoría hijo o hija explica una reducción de 12.462 registros, seguida por esposo o esposa y conviviente. La conclusión es que la pérdida total proviene de la cobertura dependiente, no del núcleo cotizante.”

## 05:30–06:40 · Hallazgo 4: género y roles — Andy Pasmiño

“En julio, las mujeres representaron 53,37 % del total. Sin embargo, la distribución cambia según el rol: las mujeres fueron 97,84 % de convivientes, pero 39,25 % de jefes cotizantes. Las barras divergentes colocan a las mujeres a la izquierda y a los hombres a la derecha, facilitando la comparación. El Sankey permite seguir el flujo desde género hasta grupo de rol y relación familiar.”

## 06:40–07:35 · Hallazgo 5: cantones — Andy Pasmiño

“A nivel cantonal, 181 combinaciones provincia–cantón disminuyeron, 30 aumentaron y 3 no cambiaron. Babahoyo tuvo el mayor aumento, con 951 personas, mientras El Carmen tuvo la mayor disminución, con 962. El usuario puede filtrar por provincia, cambiar entre variación absoluta y porcentual, elegir cuántos extremos observar y buscar un cantón específico.”

## 07:35–08:10 · Conclusiones — Andy Pasmiño

“La cobertura nacional se contrajo de forma persistente. Territorialmente, la caída fue generalizada, aunque Los Ríos y Pichincha crecieron. Estructuralmente, los jefes aumentaron y los dependientes explicaron más que toda la reducción neta. La mayoría femenina coexistió con diferencias importantes entre roles familiares.”

## 08:10–08:40 · Recomendaciones y créditos — participación conjunta

“Recomendamos crear alertas territoriales mensuales, separar los indicadores de cobertura y sostenibilidad, investigar causas con datos de altas y bajas, y fortalecer los códigos geográficos. Este trabajo corresponde a la carrera de Ingeniería de Software de la Universidad Laica Eloy Alfaro de Manabí, asignatura IS-604 Visualización de Datos, docente Legarda Albiño Anthony Christopher, Mgs. Integrantes: Isaac Zacharias, Renato Capa y Andy Pasmiño. Se utilizaron Plotly.js, GSAP, HTML, CSS, JavaScript y cartografía GeoJSON.”
