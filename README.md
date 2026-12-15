# Forge — entrenamiento de fuerza, todo desbloqueado (Edición Fundador 1.1.0)

Forge es una app web progresiva (PWA) original para registrar entrenamientos de fuerza: rutinas con carpetas, entrenamiento en curso con superseries, RPE y temporizador de descanso, historial editable, progreso con gráficas, mapas musculares, medidas corporales completas, récords con medallas anuales, calculadoras y biblioteca de ejercicios. Sincroniza tus datos de **Hevy** (API oficial o CSV) de forma automática y en vivo mientras la app está abierta. Interfaz en español, tema oscuro y acento lima. No está afiliada a Hevy; usa únicamente la API pública de tu cuenta o los archivos que tú exportas.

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

No caduca ni pide pagos. Al publicar una versión nueva, Forge la descarga en segundo plano y se recarga sola una vez cuando el service worker nuevo toma el control; si no la ves cambiar en la primera apertura, ciérrala y vuelve a abrirla.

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

### Sin clave: importar CSV de Hevy

En **Ajustes → Hevy** puedes importar los archivos exportados desde Hevy (Perfil → Ajustes → Exportar e importar datos). Los archivos se leen en tu dispositivo; nada se sube a ningún servidor.

- **Entrenamientos** (`workouts.csv`): crea o actualiza entrenos; si más tarde conectas la API, se adoptan sin duplicarse.
- **Medidas** (`measurements.csv`): importa peso y perímetros por fecha.

Si tienes clave API y también CSV, la API tiene prioridad y adopta los entrenos importados por CSV del mismo día y nombre.

## Funciones

- **Inicio** — saludo, entreno vacío, rutinas fijadas, entrenos recientes, banner de entreno en curso y accesos rápidos (ejercicios, medidas).
- **Rutinas** — crear, editar y eliminar; **carpetas** con filtros (las de Hevy se gestionan desde Hevy); notas por rutina y por ejercicio; **superseries**; compartir como texto; 4 rutinas de ejemplo.
- **Entrenamiento activo** — cronómetro, peso, repeticiones y **RPE** por serie, tipos de serie (normal, calentamiento, fallo, dropset), **superseries** agrupadas visualmente, **notas fijadas por ejercicio**, notas de sesión y descripción del entreno, heredar pesos, menú de ejercicio, minimizar y descartar.
- **Descanso automático** — cuenta atrás configurable, +15 s, saltar, vibración y sonido.
- **Resumen** — duración, volumen, series, récords personales, repetición del entreno.
- **Historial** — calendario mensual, filtro por día, detalle completo con RPE, duración/distancia y superseries, **editar entrenamientos pasados**, compartir, repetir y eliminar.
- **Progreso** — estadísticas, gráfica semanal, **mapa muscular** con series por grupo (7/30/90 días), progresión por ejercicio, récords, **medallas anuales de PR** y **medidas corporales** (peso, grasa, masa magra y 14 perímetros) con gráfica por medida.
- **Calculadoras** — **1RM estimado** (Epley con tabla de porcentajes), **discos de la barra** (discos por lado y sobrante) y **calentamiento** (series de aproximación).
- **Biblioteca** — catálogo ampliado (129 ejercicios) con búsqueda en español e inglés, pasos, consejos, historial, récords y ejercicios personalizados.
- **Ajustes** — perfil, unidades kg/lb, descanso, **Hevy** (clave, prueba, sincronización en vivo, sincronizar ahora, importar CSV), **calculadoras**, datos de ejemplo, respaldo JSON y borrado.

### Límites conocidos

- **Feed social de Hevy** y funciones de la app nativa (reloj Apple Watch/Wear OS, notificaciones push) no existen en una PWA offline: no se replican.
- Las ediciones hechas en Forge sobre entrenos que vienen de Hevy se sobrescriben en la siguiente sincronización (Forge es espejo de Hevy en ese sentido).
- El borrado de un entreno en Forge no lo borra en Hevy.

## Datos, respaldo y privacidad

- No hay servidor propio ni cuentas: los datos se guardan en `localStorage` bajo la clave `forge_data_v1`.
- La única conexión externa es `https://api.hevyapp.com` cuando activas la sincronización con tu clave.
- **Exportar respaldo** (json) → **Importar respaldo** carga un archivo exportado desde Ajustes.
- En iPhone, los datos de una app instalada van asociados a su origen (`https://tu-dominio`). Si cambias de dominio, exporta e importa el respaldo.

## Estructura

```
forge/
├─ index.html              Armazón con meta iOS/PWA y arranque
├─ manifest.webmanifest    Instalación, iconos, colores
├─ sw.js                   Service worker: caché del shell y offline
├─ styles.css              Hoja de estilos (móvil primero, tema oscuro)
├─ icons/                  Iconos 192/512/maskable/180 y favicon
└─ js/
   ├─ exercises.js         Catálogo de ejercicios, músculos y material
   ├─ charts.js            Gráficas en canvas (línea y barras)
   ├─ hevy.js              Cliente de la API de Hevy, sync en vivo e importación CSV
   └─ app.js               Lógica, vistas y manejo de eventos
```

Rutas relativas en todo el proyecto: el mismo contenido funciona en la raíz de un dominio o en un subdirectorio.

## Solución de problemas

- **No sale «Añadir a pantalla de inicio» en iOS**: usa Safari, espera a que cargue del todo y comprueba que la URL es `https://`.
- **La app no se actualiza tras publicar cambios**: ciérrala y ábrela de nuevo; el service worker nuevo se instala y Forge se recarga sola una vez. Si hace falta, ábrela una segunda vez.
- **La clave de Hevy da error 401**: copia de nuevo la clave desde `https://hevy.com/settings?developer`; requiere Hevy Pro.
- **Error 429**: Hevy limitó las peticiones de tu cuenta; Forge reintenta solo en unos minutos.
- **La importación CSV falla**: usa los CSV originales de Hevy (columnas `title`, `start_time`, `exercise_title`, `set_type`, `weight_kg`/`weight_lbs`, `reps`…); medidas con columnas como `weight_kg`, `fat_percent`, `waist`, etc.
- **Cambio de unidades**: el selector kg/lb de Ajustes solo afecta a la visualización y a la entrada; los registros se guardan en kg y no se alteran.
