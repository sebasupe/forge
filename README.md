# Forge — entrenamiento de fuerza, todo desbloqueado (Edición Fundador 2.0.0)

Forge es una app web progresiva (PWA) original para registrar entrenamientos de fuerza: rutinas con carpetas, entrenamiento en curso con superseries, RPE y temporizador de descanso, historial editable, progreso con gráficas, mapas musculares, medidas corporales completas, récords con medallas anuales, **Resumen del año** estilo historia, calculadoras y biblioteca de ejercicios. Sincroniza tus datos de **Hevy** sin clave API (puente desde hevy.com o CSV) o de forma automática y en vivo con la API oficial. Interfaz en español, tema oscuro y acento lima. No está afiliada a Hevy; usa únicamente la API de tu cuenta o los archivos que tú exportas.

Todas las funciones están incluidas y desbloqueadas de forma permanente: sin cuenta, sin suscripción, sin anuncios y sin caducidad. Los datos viven en tu iPhone y la app funciona sin conexión.

## Probarla en el ordenador

Hace falta un servidor local (el service worker no se registra con `file://`):

```
python -m http.server 8137 --bind 127.0.0.1 --directory forge
```

Abre `http://127.0.0.1:8137/` en Chrome o Edge.

## Instalarla gratis y para siempre en el iPhone

La app se publica con GitHub Pages desde la rama `main` de la raíz del repositorio:

`https://sebasupe.github.io/forge/`

Después, en el iPhone:

1. Abre la URL HTTPS en **Safari** (tiene que ser Safari, no Chrome ni el navegador de la app de Instagram).
2. Toca **Compartir** → **Añadir a pantalla de inicio** → **Añadir**.
3. Listo: el icono de Forge queda en la pantalla de inicio y abre a pantalla completa, sin barra del navegador.

No caduca ni pide pagos. Cómo llegan las versiones nuevas:

- El service worker sirve **red primero** con un margen de 4,5 s: con internet siempre arranca el código recién publicado; sin cobertura usa la caché.
- Al abrir o volver a Forge, la app consulta `version.json` sin caché. Si la versión publicada no coincide con la cargada, borra cachés y service workers viejos y se recarga una vez.
- Si vienes de la versión 1.0 o 1.1.0 (caché vieja), la primera apertura instala el service worker nuevo y la app se recarga sola; si el icono sigue igual, ciérrala desde el selector de apps y ábrela otra vez.

## Sincronización con Hevy

### En vivo (recomendado, requiere Hevy Pro)

1. En Hevy: **Perfil → Ajustes → Desarrollador** o entra en `https://hevy.com/settings?developer` y copia tu clave API.
2. En Forge: **Ajustes → Hevy**, pega la clave y pulsa **Guardar y sincronizar**.
3. Listo. Forge importa:
   - **Entrenamientos** con series, pesos, repeticiones, RPE, tipos de serie, distancia, duración, notas y descripción.
   - **Rutinas** con sus ejercicios, series objetivo, descansos, notas, superseries y **carpetas**.
   - **Medidas corporales**: peso, grasa, masa magra y todos los perímetros.
   - **Ejercicios**: empareja los de Hevy con el catálogo de Forge y crea automáticamente los personalizados que no existan.

### Cómo funciona la actualización en vivo

- Al abrir o volver a Forge (o al recuperar conexión), sincroniza si los datos tienen más de unos segundos.
- Mientras Forge está abierta en primer plano, consulta cada 20 s el **feed de eventos** de Hevy (`/v1/workouts/events`): si añades, editas o borras un entrenamiento en Hevy, aparece o desaparece en Forge con un aviso.
- Cada 5 minutos hace además una resincronización completa para traer cambios de rutinas, carpetas y medidas.
- En segundo plano respeta los límites de la API con esperas progresivas ante errores 429/5xx.
- La clave se guarda solo en tu dispositivo y puedes quitarla en cualquier momento desde Ajustes.

> En iPhone, una PWA instalada no puede ejecutar temporizadores en segundo plano: la sincronización en vivo corre mientras Forge está abierta y se pone al día al instante al reabrirla o recuperar cobertura.

## Sin clave API: puente desde hevy.com

El camino gratuito usa la sesión que ya tienes abierta en **hevy.com** desde Safari (no funciona dentro de la PWA: Safari y la app instalada tienen almacenamiento separado).

1. En Forge: **Ajustes → Hevy → Copiar marcador**.
2. Abre la app **Safari** (no el navegador interno de Forge) y entra en `https://hevy.com` con tu cuenta iniciada. En hevy.com toca **Compartir → Añadir marcador** y guárdalo como «Forge Hevy».
3. Abre **Marcadores**, edita «Forge Hevy» y pega el código copiado como URL (debe empezar por `javascript:`).
4. **Estando en la página de hevy.com** (viendo tu cuenta, no en la pantalla de Inicio de Safari), abre **Marcadores** y toca «Forge Hevy». El marcador lee tu sesión (cookies `auth2.0-token` o `access-token`), descarga todos tus entrenamientos y abre un panel con el CSV; pulsa **Copiar todo**. Si no encuentra sesión, el panel te dice en qué web estás y qué cookies ve.
5. Vuelve a Forge → **Ajustes → Hevy → Pegar de Hevy**. Forge lee el portapapeles, detecta si son entrenos o medidas e importa con **reemplazo**: borra los entrenos y medidas que vinieron antes de Hevy y conserva los que creaste tú en Forge. Si Safari pide permiso o bloquea el portapapeles, se abre un cuadro para pegar el texto a mano.

Detalles del puente:

- El marcador funciona en hevy.com porque usa la cookie de sesión (`auth2.0-token`) y la API web del propio sitio; si el token está caducado lo renueva con `refresh_token`. Forge nunca ve tu contraseña ni tu sesión.
- Convierte todos los entrenamientos (nombre, fechas, descripción, ejercicios, notas, superseries, series, tipo, peso en kg, reps, distancia en km, duración y RPE) al CSV de Hevy.
- **La web de Hevy no expone medidas corporales**: esas solo vienen del CSV de la app de Hevy (ver abajo).
- El puente no requiere Hevy Pro, cuenta en Forge ni servidores intermedios.

### Importar CSV de Hevy (entrenos y medidas)

En **Ajustes → Hevy** pulsa **Importar CSV** y elige uno o varios archivos exportados desde la app de Hevy (Perfil → Ajustes → Exportar e importar datos → Exportar entrenamientos / Exportar medidas). Forge detecta el tipo de cada archivo, los lee en tu dispositivo y reemplaza los datos anteriores de Hevy igual que el puente. Es el único camino para las medidas corporales.

Si también usas la clave API, la API tiene prioridad sobre los CSV y adopta los entrenos importados del mismo día y nombre.

## Sincronización en vivo con la API (opcional, requiere Hevy Pro)

Sigue disponible para quien tenga clave API. Se configura en **Ajustes → Hevy → Con clave API de Hevy Pro (opcional)**: pega la clave desde `https://hevy.com/settings?developer` y pulsa **Guardar y sincronizar**. Importa entrenos, rutinas con carpetas, medidas y ejercicios personalizados. En vivo consulta eventos cada 20 s y hace resincronización completa cada 5 min mientras Forge esté abierta; la clave se guarda solo en tu dispositivo.

## Funciones

- **Inicio** — saludo, entreno vacío, rutinas fijadas, entrenos recientes, banner de entreno en curso, accesos rápidos (ejercicios, medidas) y **banner del Resumen del año**.
- **Rutinas** — crear, editar y eliminar; **carpetas** con filtros (las de Hevy se gestionan desde Hevy); notas por rutina y por ejercicio; **superseries**; duración estimada y series totales en el detalle; compartir como texto; 4 rutinas de ejemplo.
- **Entrenamiento activo** — cronómetro, peso, repeticiones y **RPE** por serie, tipos de serie (normal, calentamiento, fallo, dropset), **superseries** agrupadas visualmente, **notas fijadas por ejercicio**, notas de sesión y descripción del entreno, heredar pesos, menú de ejercicio, minimizar y descartar.
- **Descanso automático** — cuenta atrás configurable, +15 s, saltar, vibración y sonido.
- **Resumen** — duración, volumen, series, repeticiones, músculos trabajados, récords personales y repetición del entreno.
- **Historial** — calendario mensual, filtro por día, detalle completo con RPE, duración/distancia y superseries, **editar entrenamientos pasados**, compartir, repetir y eliminar.
- **Progreso** — cabecera de perfil (nombre, desde cuándo entrenas, totales y racha), panel con accesos a **Calendario, Ejercicios, Medidas y Estadísticas**, banner del **Resumen del año**, totales de siempre, estadísticas por rango (**12 semanas / año / todo**), **mapa de constancia** de 16 semanas, gráfica semanal, **mapa muscular** con series por grupo (7/30/90 días), progresión por ejercicio, récords, **medallas anuales de PR** y **medidas corporales** (peso, grasa, masa magra y 14 perímetros) con gráfica por medida.
- **Resumen del año** — historia deslizable por años (portada, constancia con anillo de meses activos y barras por mes, volumen y marcas de fuerza, tiempo y día favorito, ejercicio estrella con podio, reparto muscular en dona, récords personales con cambio de peso corporal y cierre con 8 cifras); se abre desde Inicio o Progreso y se comparte como texto.
- **Calculadoras** — **1RM estimado** (Epley con tabla de porcentajes), **discos de la barra** (discos por lado y sobrante) y **calentamiento** (series de aproximación).
- **Biblioteca** — catálogo ampliado (221 ejercicios) con búsqueda en español e inglés, pasos, consejos, historial, récords y ejercicios personalizados.
- **Ajustes** — perfil, unidades kg/lb, descanso, **Hevy** (puente sin clave, pegar de Hevy, importar CSV, y clave API opcional con sincronización en vivo), **calculadoras**, datos de ejemplo, respaldo JSON y borrado.

### Límites conocidos

- **Feed social de Hevy** y funciones de la app nativa (reloj Apple Watch/Wear OS, notificaciones push) no existen en una PWA offline: no se replican.
- Las ediciones hechas en Forge sobre entrenos que vienen de Hevy se sobrescriben en la siguiente sincronización (Forge es espejo de Hevy en ese sentido).
- El borrado de un entreno en Forge no lo borra en Hevy.

## Datos, respaldo y privacidad

- No hay servidor propio ni cuentas: los datos se guardan en `localStorage` bajo la clave `forge_data_v1`.
- La única conexión externa de Forge es `https://api.hevyapp.com` cuando usas la clave API. El marcador se ejecuta aparte, dentro de `https://hevy.com`, y no envía nada a Forge: solo deja el CSV en tu portapapeles.
- `version.json` es un archivo estático del mismo sitio que solo contiene el número de versión.
- **Exportar respaldo** (json) → **Importar respaldo** carga un archivo exportado desde Ajustes.
- En iPhone, los datos de una app instalada van asociados a su origen (`https://tu-dominio`). Si cambias de dominio, exporta e importa el respaldo.

## Estructura

```
forge/
├─ index.html              Armazón con meta iOS/PWA y arranque
├─ manifest.webmanifest    Instalación, iconos, colores
├─ sw.js                   Service worker v4: red primero, caché de respaldo
├─ version.json            Versión publicada para la autoactualización
├─ styles.css              Hoja de estilos (móvil primero, tema oscuro)
├─ icons/                  Iconos 192/512/maskable/180 y favicon
└─ js/
   ├─ exercises.js         Catálogo de ejercicios, músculos y material
   ├─ charts.js            Gráficas en canvas (línea, barras, anillo de progreso y dona)
   ├─ hevy.js              Cliente de la API de Hevy, sync en vivo e importación CSV
   └─ app.js               Lógica, vistas y manejo de eventos
```

Rutas relativas en todo el proyecto: el mismo contenido funciona en la raíz de un dominio o en un subdirectorio.

## Solución de problemas

- **No sale «Añadir a pantalla de inicio» en iOS**: usa Safari, espera a que cargue del todo y comprueba que la URL es `https://`.
- **La app no se actualiza tras publicar cambios**: el service worker v4 carga red primero y `version.json` fuerza la recarga si hay versión nueva; si vienes de una versión vieja, ciérrala desde el selector de apps y ábrela una segunda vez. En la PWA instalada la caché de Safari puede tardar unos minutos de GitHub Pages (`max-age=600`) en ver el archivo nuevo.
- **El marcador no hace nada en Safari**: comprueba que lo guardaste en Marcadores (no en la barra de direcciones), que abriste `hevy.com` con la sesión iniciada y que tocas el marcador **dentro de la página de hevy.com**, no en la pantalla de Inicio ni en una pestaña nueva. La versión 1.1.3 muestra un panel de diagnóstico si estás en otra web o si no ve cookies de sesión.
- **El marcador dice «sesion caducada» o «Tu sesion de hevy.com caduco»**: recarga hevy.com, inicia sesión y toca otra vez el marcador.
- **Pegar de Hevy no lee el portapapeles**: Safari pide permiso al pegar; acepta el aviso. Si lo bloquea, se abre el cuadro «Pegar de Hevy» para pegar el texto a mano y pulsar **Importar y reemplazar**.
- **Las medidas no llegan con el marcador**: la web de Hevy no las expone; expórtalas desde la app de Hevy y usa **Importar CSV**.
- **La clave de Hevy da error 401**: copia de nuevo la clave desde `https://hevy.com/settings?developer`; requiere Hevy Pro.
- **Error 429**: Hevy limitó las peticiones de tu cuenta; Forge reintenta solo en unos minutos.
- **La importación CSV falla**: usa los CSV originales de Hevy (columnas `title`, `start_time`, `exercise_title`, `set_type`, `weight_kg`/`weight_lbs`, `reps`…); medidas con columnas como `weight_kg`, `fat_percent`, `waist`, etc.
- **Cambio de unidades**: el selector kg/lb de Ajustes solo afecta a la visualización y a la entrada; los registros se guardan en kg y no se alteran.
