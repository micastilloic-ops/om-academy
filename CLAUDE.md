# O&M Academy — guía para continuar el proyecto

Plataforma web y app Android para aprender operación y mantenimiento de FV y baterías, desde cero.
Se habla en español, de tú. Respuestas cortas: se leen en el móvil.

## Dónde está cada cosa
- `fuente/`: código (`dist`), pruebas, app Android, empaquetador. Detalle en `fuente/LEEME.md`.
- `app/`: la actualización que descargan las apps instaladas (`version.json`, `paquete.json` firmado).
- `noticias/ultimas.json`: revista diaria. La escribe una tarea programada; no tocar a mano.
- `OM_Academy.apk`: instalador.
- Además hay una versión web en un artefacto privado de Claude ("O&M Academy"). Su enlace está en las instrucciones del proyecto.

## Antes de cambiar nada
1. `git pull --rebase`. Nunca `--force`.
2. Comparar los archivos del artefacto con `fuente/dist`: otra conversación puede haberlos cambiado. Manda lo más nuevo.
3. `dist/sg350.jpg` (foto de un equipo real) solo existe en el artefacto. No borrarla ni subirla aquí.

## Claves (no están aquí)
- `publicar/clave_actualizaciones.pem`: firma las actualizaciones de la app.
- `android/clave_firma.pem`: firma el APK.
- Las tiene la persona propietaria en el ZIP del proyecto (`OM_Academy_v24.zip` o el de la v16). Pedirlas solo al publicar. Nunca subirlas ni compartirlas. No generar otras: las apps instaladas rechazarían la actualización.

## Publicar una versión N
1. Copiar `fuente/` a una carpeta de trabajo; añadir la clave en `publicar/` y copiar `OM_Academy.apk` a la raíz de esa carpeta (lo usa la prueba).
2. Cambiar `dist`, incluida la línea `NOVEDAD` de `dist/actualiza.js`.
3. Pasar las pruebas de lo que se ha tocado, más `test_actualizacion.py`, `test_app.py` y `test_progreso.py paquete_viejo paquete_nuevo`. Las pruebas sirven `dist` como indica LEEME.
4. `python3 publicar/empaquetar.py N <raíz del repositorio> "notas"`.
5. Copiar los cambios a `fuente/`, commit, push. Comprobar `app/version.json` y el sha256 de `paquete.json` en `origin/main`.
6. Subir al artefacto los archivos cambiados de `dist` (modo patch).

No decir que las pruebas han pasado hasta que terminen. Avisar antes de un trabajo largo.

## Cuidado
- El repositorio es público: nada de documentos internos, datos de empresa o clientes, ni datos personales. Si hace falta material interno, primero hacerlo privado o cifrarlo (la app depende de que sea público).
- Código sin dependencias ni compilación. Los scripts comparten ámbito global; un módulo nuevo se carga antes de `planta3d.js`, que hace la primera navegación.
- El contenido técnico no está revisado por un ingeniero ni por PRL.

## Pendiente (opcional)
- Alarmas del PowerTitan cuando haya lista o manual.
- Reto de avería contrarreloj con Vega (propuesto, sin decidir).
- `test_3d.py`: un fallo leve en el reto de calor del inversor (conector de string dañado poco visible a un tamaño de pantalla).
- Sin probar: iPhone/Safari, Firefox, lector de pantalla, alumnos reales, chat con clave de API real.
