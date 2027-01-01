# O&M Academy v24

Ejecutar: `cd dist && python3 -m http.server 8000 --bind 127.0.0.1` y abrir http://127.0.0.1:8000/

## App de Android (`OM_Academy.apk`)
- Instalar: abrir el archivo en el teléfono y permitir la instalación desde esa aplicación. Android 7 o posterior. No está en Google Play: Play Protect puede avisar.
- Todo el curso va dentro y funciona sin conexión. Las noticias se leen de los RSS públicos de los medios al abrir la app, si han pasado 3 horas o ha cambiado el día.
- Permisos: internet y vibración. Los enlaces se abren en el navegador del teléfono.
- `android/construir_apk.py` crea el instalador sin SDK. `android/verificar_apk.py` lo relee con código aparte. `android/proyecto` es el mismo programa para Android Studio.
- `android/clave_firma.pem` firma las actualizaciones: guárdala y no la compartas. Sin ella, una versión nueva no se instala encima de esta.
- Sin probar en un teléfono real. El laboratorio de importar archivos no abre el selector de archivos dentro de la app.

## Organización (`orden.js`, `orden.css`)
- Cinco pestañas, iguales en móvil y ordenador: Aprende (equipos y curso), Practica (`#practicar`: turnos, misiones, laboratorio, casos y planta en 3D), Averías (guías y alarmas), Noticias y Progreso.
- La tabla `SITIOS` de `main.js` dice a qué pestaña pertenece cada ruta y adónde vuelve. Una pantalla nueva se añade ahí y en `practiceHome`, sin escribir su propio enlace de volver.
- `fichas.js`: una ficha por equipo (`#e-inversor`, `#e-rele`…) con sus piezas, qué hace cada una, su modelo 3D y su simulador. Las piezas salen de `E3`; las de seguidor, relé, multímetro y cámara están escritas ahí, sin revisión de un ingeniero.
- `LLEVO` (en `orden.js`) cuenta lo hecho de cada apartado, para Practica y Progreso.
- `python3 tests/test_orden.py` comprueba pestañas, enlaces de volver y que se llega a todo desde el menú.

## Averías (`guias.js`)
- Diez guías de diagnóstico en forma de árbol. Cada paso indica si es a distancia, delante del equipo o solo para personal autorizado; estos últimos piden confirmación.
- Textos basados en el manual del SG285/320/333/350HX, el del Logger1000 y el protocolo v1.1.53 de Sungrow, leídos en parte. Cotejar con la variante real.
- `python3 tests/test_guias.py` recorre todos los pasos y comprueba que ningún camino llega a «arrancar» sin preguntar antes si hay alguien trabajando.

## Alarmas (`alarmas.js`)
- Explica todos los códigos de la tabla de averías del manual SG285/320/333/350HX (Ver29) y los estados del protocolo. Cada ficha indica si el nombre viene de ese manual, de los del SG250HX/SG125HV o de catálogos de otros modelos.
- Sin códigos de batería: falta la lista del PowerTitan. `python3 tests/test_alarmas.py` compara la cobertura con una copia independiente de la tabla.

## Publicar una actualización
1. Cambiar el contenido en `dist` y pasar las pruebas.
2. `python3 publicar/empaquetar.py VERSION ruta_del_repositorio "notas"`, con un número mayor que el de `app/version.json`.
3. Subir `app/` a la rama `main`. Las apps lo aplican al abrirse con internet (como mucho, una comprobación por hora).
- Hace falta `publicar/clave_actualizaciones.pem`. No está en el repositorio: guardarla y no compartirla.
- Si una versión no arranca tres veces seguidas, la app la descarta y vuelve al contenido instalado.
- `python3 tests/test_actualizacion.py` (21) prueba el ciclo completo, con firmas falsas y versiones rotas.

## Móvil (`movil.js`, `movil.css`) y consulta (`consulta.js`)
- Lecciones a pantalla completa, botón principal abajo, teclado numérico y vibración.
- Buscador (`#buscar`), formulario (`#formulas`) y vídeos externos elegidos por título, sin revisar.
- `python3 tests/test_app.py` (60) simula la app, con y sin red.

## Aprende
9 bloques, 26 unidades, 127 lecciones, 308 explicaciones y 452 ejercicios (muchos con números nuevos cada vez).
- `curso0.js`: dibujos y tipos de tarjeta. `curso1.js` a `curso4.js`: contenido. `leccion.js`: motor, repaso, pruebas, apuntes y temario.
- Cada unidad: apuntes y prueba de 12 preguntas (80 % para superarla; sirve para saltar lo que ya sabes).
- Repaso espaciado: 1, 3, 7, 16, 35 y 90 días.
- El temario y los planes de estudio consultados están en `#temario`.

## Nivel universitario (`uni.js`)
- 26 lecciones opcionales, una por unidad: 29 demostraciones paso a paso, 32 problemas largos con datos nuevos, 26 gráficos con reto y bibliografía. Fórmulas en MathML nativo.
- Cada demostración declara sus hipótesis y dónde deja de valer. `python3 tests/test_uni.py` resuelve las 26.

## Noticias (`noticias.js`, `noticias.css`)
- Lee la colección `ediciones` de la base de datos del artefacto. Una tarea programada escribe una edición al día. Solo escribe la persona propietaria.
- Los temas preferidos se guardan en `revista/ajustes`.
- En la app no se usa esa base de datos: se leen los RSS (lista en `FEEDS`). Al abrir el curso desde el ordenador, el navegador bloquea esos RSS.

## Revisión independiente
Cuatro revisores (agentes de Claude, no personas) leyeron el temario por especialidades: 74 hallazgos, contrastados y corregidos. No equivale a la firma de un ingeniero ni de PRL.
- Los textos del BOE no se pudieron abrir desde aquí. Cotejar RD 614/2001 (anexo I), RD 1064/2026 y Orden TED/82/2026 con el original.

## 3D
- `motor3d.js`: motor propio en WebGL 2, sin dependencias ni conexión. `equipos3d.js`: cinco equipos con piezas, averías y retos. `planta3d.js`: planta, seguidores, energía y dron.
- Disposición de piezas y temperaturas didácticas: no son planos ni datos de fabricante.
- `real3d.js` (v22): aspecto realista de la planta. Atmósfera calculada, nubes, reflejos, materiales metal/rugosidad, dos mapas de sombra y oclusión ambiental. Baja la resolución si el móvil va lento y, si aun así no puede, vuelve al dibujo anterior. La vista térmica no cambia.
- `inversor3d.js` (v23): inversor según fotos de un equipo real y guía `#inv-dentro`. `vis` indica si cada pieza está identificada, es probable o no se ve. La foto (`dist/sg350.jpg`) solo va en la versión web: no se sube a este repositorio público. Sin ella sale un dibujo.
- `python3 tests/test_3d.py` recorre todas las piezas y averías tocando el modelo.

## Vega, la tutora (`vega.js`, `vega.css`, chat en `sol.js`)
- Al preguntar, envía a Claude la pregunta, la conversación reciente y el contenido de la pantalla. Usa la cuenta de Claude de quien pregunta y pide permiso la primera vez.
- Las normas de Vega están en `RULES`. La conversación se guarda solo en la pestaña.
- En la copia local (este ZIP) no hay conexión con Claude: Vega busca la explicación del curso que mejor encaja.
- `vega.js` modela y anima el personaje (diseño propio) con WebGL, sin librerías. Si el dispositivo no lo admite, sale un retrato fijo. API: `Vega.crea('cara'|'busto'|'cuerpo')`, `Vega.gesto(nombre, segundos)`.
- `reto.js`: página `#vega`, reto `#reto` de 60 segundos, tres objetivos al día, estrellas y equipo que se desbloquea. Se guarda en `omVega`, solo en el dispositivo.
- Las clases CSS y el archivo del chat conservan el nombre «sol».

## Progreso (`progreso.js`)
- Versión web: copia privada en la cuenta (`data/users/<id>/progreso`). App: se guarda en el móvil.
- Código para pasarlo de un sitio a otro. Al juntar dos copias solo se suma.
- Desde v22, la copia y el código incluyen los partes de avería (`omG1h`). La página `#traslado` explica cómo cambiar de móvil, con un QR al instalador.
- `omCur` guarda las lecciones a medias. `python3 tests/test_progreso.py` prueba el paso de la versión publicada a la nueva.

## Pruebas (Chromium, 360, 390 y 1280 px)
- `python3 tests/verificar_calculos.py`: recalcula aparte las operaciones escritas y contrasta respuestas.
- `test_sol.py` (50), con un Claude simulado.
- `test_uni.py` (440) y `test_noticias.py` (71, con base de datos simulada).
- `test_juego.py` (447), `test_equipos.py` (123), `test_misiones.py` (78), `test.py` (96).

No probado: móviles físicos, Safari/iOS, Firefox, lector de pantalla, alumnos reales.

- `python3 tests/test_vega.py`: Vega, reto, objetivos, equipo y retrato de reserva.

## Límites
- Texto técnico redactado para este curso, sin revisión de un ingeniero ni de PRL. Revisar antes de usarlo como formación interna.
- Las fuentes de planes de estudio se leyeron en parte: del BOJA de Andalucía, casi todo; del RD 1127/2010, la primera mitad. El BOE del RD 385/2011 no se pudo abrir.
- Los valores de IEC 62446-1 proceden de resúmenes públicos (Fluke e Hioki), no de la norma.
- No sustituye a la FP, al certificado, al grado ni a la práctica supervisada. No habilita para trabajar en instalaciones.
