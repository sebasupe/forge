# Forge — entrenamiento de fuerza, todo desbloqueado

Forge es una app web progresiva (PWA) original para registrar entrenamientos de fuerza: rutinas, entrenamiento en curso con temporizador de descanso, historial con calendario, progreso con gráficas, récords personales, peso corporal y biblioteca de 129 ejercicios. Interfaz en español, tema oscuro y acento lima. No está afiliada a Hevy; el flujo de uso se inspira en los entrenadores de fuerza modernos.

Todas las funciones están incluidas y desbloqueadas de forma permanente: sin cuenta, sin suscripción, sin anuncios y sin caducidad. Los datos viven en tu iPhone y la app funciona sin conexión.

## Probarla en el ordenador

Hace falta un servidor local (el service worker no se registra con `file://`):

```
python -m http.server 8137 --bind 127.0.0.1 --directory forge
```

Abre `http://127.0.0.1:8137/` en Chrome o Edge.

## Instalarla gratis y para siempre en el iPhone

El único paso que requiere red es publicar la carpeta `forge` en un alojamiento HTTPS gratuito. Cualquiera de estos sirve y no necesita tarjeta:

1. **Netlify Drop** — entra en `https://app.netlify.com/drop`, arrastra la carpeta `forge` entera a la página y espera la URL `https://…netlify.app`.
2. **GitHub Pages** — crea un repositorio, sube el contenido de `forge` a la rama `main` y activa Settings → Pages → Deploy from a branch (`main` / `/root`).
3. **Cloudflare Pages** — Direct Upload de la carpeta `forge`.

Después, en el iPhone:

1. Abre la URL HTTPS en **Safari** (tiene que ser Safari, no Chrome ni el navegador de la app de Instagram).
2. Toca **Compartir** → **Añadir a pantalla de inicio** → **Añadir**.
3. Listo: el icono de Forge queda en la pantalla de inicio y abre a pantalla completa, sin barra del navegador.

No caduca ni pide pagos. Mientras el alojamiento siga activo, las actualizaciones llegan solas; si algún día quitaras el alojamiento, la copia instalada con la app abierta al menos una vez sigue arrancando sin red gracias a la caché local. Para no depender de nadie, exporta un respaldo desde Ajustes de vez en cuando.

> La guía también está dentro de la app: Ajustes → «Cómo instalar en iPhone».

## Funciones

- **Inicio** — saludo, botón de entrenamiento vacío, rutinas fijadas, entrenos recientes, banner para reanudar el entreno en curso y accesos rápidos.
- **Rutinas** — crear, editar, reordenar, duplicar y eliminar; 4 rutinas de ejemplo (Empuje, Tirón, Pierna, Cuerpo completo); selector de ejercicios con búsqueda sin tildes y filtro por músculo.
- **Entrenamiento activo** — cronómetro, series con peso y repeticiones, tipos de serie (normal, calentamiento, fallo, dropset), añadir/eliminar series, heredar pesos, notas por ejercicio, menú de ejercicio (historial, nota, reemplazar, eliminar), renombrar, minimizar para seguir luego y descartar.
- **Descanso automático** — barra con cuenta atrás configurable, +15 s, saltar y vibración/aviso al terminar.
- **Resumen** — duración, volumen, series, récords personales (PR) detectados y repetición del entreno.
- **Historial** — calendario mensual, filtro por día, lista de entrenos y detalle completo por ejercicio; repetir cualquier entreno con pesos precargados.
- **Progreso** — entrenos totales, racha, volumen, duración media, gráficas semanales (volumen, entrenos, repeticiones), evolución por ejercicio (peso máximo, 1RM estimado, volumen, repeticiones), peso corporal y lista de PR.
- **Biblioteca** — 129 ejercicios con grupo muscular y material, pasos, consejos, gráfica de historial, récords y búsqueda instantánea; creación de ejercicios personalizados.
- **Ajustes** — nombre, unidades kg/lb (los pesos se guardan internamente en kg y se convierten al mostrar), descanso, descanso automático, sonido, peso corporal, datos de ejemplo, exportar/importar respaldo JSON y borrado completo.

## Datos, respaldo y privacidad

- No hay servidor ni cuentas: nada sale del dispositivo.
- Todo se guarda en `localStorage` bajo la clave `forge_data_v1`.
- **Exportar respaldo** (json) → **Importar respaldo** carga un archivo exportado desde Ajustes.
- Cargar datos de ejemplo o restablecer borra los datos actuales: pide confirmación antes.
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
   ├─ exercises.js         Catálogo de 129 ejercicios, músculos y material
   ├─ charts.js            Gráficas en canvas (línea y barras)
   └─ app.js               Lógica, vistas y manejo de eventos
```

Rutas relativas en todo el proyecto: el mismo contenido funciona en la raíz de un dominio o en un subdirectorio.

## Solución de problemas

- **No sale «Añadir a pantalla de inicio» en iOS**: usa Safari, espera a que cargue del todo y comprueba que la URL es `https://`.
- **La app no se actualiza tras publicar cambios**: cierra la app instalada, ábrela de nuevo y espera unos segundos; el service worker revalida en segundo plano.
- **La importación falla**: el archivo debe ser un respaldo JSON exportado por Forge (campos `app: "forge"` y `data`).
- **Cambio de unidades**: el selector kg/lb de Ajustes solo afecta a la visualización y a la entrada; los registros guardados no se alteran.
