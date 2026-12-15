// language: JavaScript, file: js/hevy.js, target: browser (Forge PWA)
// Puente con Hevy: API oficial (https://api.hevyapp.com/v1) e importación de CSV exportados.
// No copia código ni recursos de Hevy: solo lee los datos de la cuenta mediante la API pública
// o los archivos CSV que el propio usuario exporta desde la app.
(function () {
  'use strict';

  const API_BASE = 'https://api.hevyapp.com/v1';
  const KG_PER_LB = 0.45359237;
  const AUTO_MAX_AGE_MS = 15 * 1000;            // auto-sincroniza si la última fue hace más de 15 s
  const LIVE_EVENTS_MS = 20 * 1000;             // sondeo del feed de eventos de Hevy cada 20 s
  const LIVE_FULL_MS = 5 * 60 * 1000;           // resincronización completa (rutinas/medidas) cada 5 min

  // ---------- Traducciones de enums de Hevy ----------
  const MUSCLE_FROM_HEVY = {
    chest: 'chest', shoulders: 'shoulders', biceps: 'biceps', triceps: 'triceps',
    forearms: 'forearms', quadriceps: 'quads', hamstrings: 'hamstrings', calves: 'calves',
    glutes: 'glutes', abductors: 'glutes', adductors: 'quads', lats: 'back', upper_back: 'back',
    traps: 'back', lower_back: 'back', abdominals: 'core', cardio: 'cardio', neck: 'fullbody',
    full_body: 'fullbody', other: 'fullbody'
  };
  const EQUIP_FROM_HEVY = {
    barbell: 'Barra', dumbbell: 'Mancuernas', kettlebell: 'Kettlebell', machine: 'Máquina',
    plate: 'Otro', resistance_band: 'Banda elástica', suspension: 'Peso corporal',
    none: 'Peso corporal', other: 'Otro'
  };

  // Plantillas de Hevy → ids del catálogo de Forge (títulos en inglés de la app de Hevy).
  const TITLE_ALIASES = {
    'bench press (barbell)': 'barbell-bench-press',
    'incline bench press (barbell)': 'incline-barbell-bench-press',
    'decline bench press (barbell)': 'decline-barbell-bench-press',
    'bench press (dumbbell)': 'dumbbell-bench-press',
    'incline bench press (dumbbell)': 'incline-dumbbell-press',
    'decline bench press (dumbbell)': 'decline-dumbbell-press',
    'fly (dumbbell)': 'dumbbell-fly',
    'incline fly (dumbbell)': 'incline-dumbbell-fly',
    'cable crossover': 'cable-crossover',
    'crossover (cable)': 'cable-crossover',
    'low cable crossover': 'low-cable-crossover',
    'pec deck (machine)': 'pec-deck',
    'chest press (machine)': 'machine-chest-press',
    'incline chest press (machine)': 'incline-machine-press',
    'smith machine bench press': 'smith-machine-bench-press',
    'floor press (barbell)': 'floor-press',
    'squeeze press (dumbbell)': 'dumbbell-squeeze-press',
    'pullover (dumbbell)': 'dumbbell-pullover',
    'push up (bodyweight)': 'push-up',
    'push up': 'push-up',
    'incline push up (bodyweight)': 'incline-push-up',
    'decline push up (bodyweight)': 'decline-push-up',
    'chest dip (bodyweight)': 'chest-dip',
    'chest dip': 'chest-dip',

    'deadlift (barbell)': 'deadlift',
    'trap bar deadlift (barbell)': 'trap-bar-deadlift',
    'bent over row (barbell)': 'barbell-row',
    'pendlay row (barbell)': 'pendlay-row',
    't bar row (barbell)': 't-bar-row',
    't-bar row (barbell)': 't-bar-row',
    'chest supported t bar row': 'chest-supported-t-bar-row',
    'meadows row': 'meadow-row',
    'seal row': 'seal-row',
    'landmine row': 'landmine-row',
    'seated row (cable)': 'seated-cable-row',
    'seated cable row (cable)': 'seated-cable-row',
    'lat pulldown (cable)': 'lat-pulldown',
    'wide grip lat pulldown (cable)': 'wide-grip-lat-pulldown',
    'lat pulldown - close grip (cable)': 'close-grip-lat-pulldown',
    'close grip lat pulldown (cable)': 'close-grip-lat-pulldown',
    'reverse grip lat pulldown (cable)': 'reverse-grip-lat-pulldown',
    'single arm lat pulldown (cable)': 'single-arm-lat-pulldown',
    'pull up (bodyweight)': 'pull-up',
    'pullup (bodyweight)': 'pull-up',
    'chin up (bodyweight)': 'chin-up',
    'neutral grip pull up (bodyweight)': 'neutral-grip-pull-up',
    'dumbbell row (dumbbell)': 'single-arm-dumbbell-row',
    'one arm row (dumbbell)': 'single-arm-dumbbell-row',
    'chest supported row (dumbbell)': 'chest-supported-row',
    'renegade row': 'renegade-row',
    'kettlebell row': 'kettlebell-row',
    'straight arm pulldown (cable)': 'straight-arm-pulldown',
    'pullover (machine)': 'machine-pullover',
    'seated row (machine)': 'machine-seated-row',
    'rack pull (barbell)': 'rack-pull',
    'shrug (barbell)': 'barbell-shrug',
    'shrug (dumbbell)': 'dumbbell-shrug',
    'shrug (cable)': 'cable-shrug',
    'good morning (barbell)': 'good-morning',
    'back extension (bodyweight)': 'back-extension',
    'back extension (machine)': 'back-extension',
    'superman': 'superman',
    'inverted row (bodyweight)': 'inverted-row',
    'single arm cable row (cable)': 'single-arm-cable-row',

    'overhead press (barbell)': 'overhead-press',
    'seated shoulder press (barbell)': 'seated-barbell-shoulder-press',
    'shoulder press (barbell)': 'seated-barbell-shoulder-press',
    'behind the neck press (barbell)': 'behind-the-neck-press',
    'shoulder press (dumbbell)': 'seated-dumbbell-shoulder-press',
    'seated shoulder press (dumbbell)': 'seated-dumbbell-shoulder-press',
    'arnold press (dumbbell)': 'arnold-press',
    'kettlebell press': 'kettlebell-press',
    'shoulder press (machine)': 'seated-machine-shoulder-press',
    'lateral raise (dumbbell)': 'dumbbell-lateral-raise',
    'lateral raise (cable)': 'cable-lateral-raise',
    'leaning cable lateral raise (cable)': 'leaning-lateral-raise',
    'lateral raise (machine)': 'machine-lateral-raise',
    'front raise (dumbbell)': 'front-raise',
    'front raise (cable)': 'cable-front-raise',
    'reverse fly (dumbbell)': 'reverse-fly-dumbbell',
    'rear delt fly (cable)': 'rear-delt-cable-fly',
    'reverse fly (machine)': 'machine-reverse-fly',
    'face pull (cable)': 'face-pull',
    'upright row (barbell)': 'upright-row',
    'upright row (cable)': 'cable-upright-row',
    'landmine press': 'landmine-press',
    'pike push up (bodyweight)': 'pike-push-up',

    'bicep curl (barbell)': 'barbell-curl',
    'curl (barbell)': 'barbell-curl',
    'ez bar curl (barbell)': 'ez-bar-curl',
    'drag curl (barbell)': 'drag-curl',
    'bicep curl (dumbbell)': 'dumbbell-curl',
    'curl (dumbbell)': 'dumbbell-curl',
    'alternating curl (dumbbell)': 'alternating-dumbbell-curl',
    'seated curl (dumbbell)': 'seated-dumbbell-curl',
    'hammer curl (dumbbell)': 'hammer-curl',
    'zottman curl (dumbbell)': 'zottman-curl',
    'incline curl (dumbbell)': 'incline-dumbbell-curl',
    'preacher curl (barbell)': 'preacher-curl',
    'preacher curl (machine)': 'preacher-curl',
    'curl (cable)': 'cable-curl',
    'cable curl (cable)': 'cable-curl',
    'hammer curl (cable)': 'rope-hammer-curl',
    'rope hammer curl (cable)': 'rope-hammer-curl',
    'bayesian curl (cable)': 'bayesian-curl',
    'overhead curl (cable)': 'overhead-cable-curl',
    'curl (machine)': 'machine-curl',
    'concentration curl (dumbbell)': 'concentration-curl',
    'spider curl (dumbbell)': 'spider-curl',
    'reverse curl (barbell)': 'reverse-curl',

    'close grip bench press (barbell)': 'close-grip-bench-press',
    'jm press (barbell)': 'jm-press',
    'triceps pushdown (cable)': 'triceps-pushdown',
    'triceps extension (cable)': 'triceps-pushdown',
    'triceps pushdown - rope (cable)': 'rope-pushdown',
    'rope triceps pushdown': 'rope-pushdown',
    'triceps pushdown - v bar (cable)': 'v-bar-pushdown',
    'triceps pushdown - single arm (cable)': 'single-arm-pushdown',
    'overhead triceps extension (cable)': 'overhead-cable-triceps-extension',
    'skull crusher (barbell)': 'skull-crusher',
    'skullcrusher (barbell)': 'skull-crusher',
    'triceps dip (bodyweight)': 'triceps-dip',
    'triceps dip (machine)': 'machine-triceps-dip',
    'seated triceps press (dumbbell)': 'dumbbell-overhead-triceps-extension',
    'overhead triceps extension (dumbbell)': 'dumbbell-overhead-triceps-extension',
    'bench dip (bodyweight)': 'bench-dip',
    'diamond push up (bodyweight)': 'diamond-push-up',
    'triceps kickback (dumbbell)': 'triceps-kickback',

    'squat (barbell)': 'back-squat',
    'front squat (barbell)': 'front-squat',
    'box squat (barbell)': 'box-squat',
    'hack squat (machine)': 'hack-squat',
    'pendulum squat (machine)': 'pendulum-squat',
    'v squat (machine)': 'v-squat',
    'leg press (machine)': 'leg-press',
    'single leg press (machine)': 'single-leg-leg-press',
    'goblet squat (kettlebell)': 'goblet-squat',
    'goblet squat (dumbbell)': 'goblet-squat',
    'bulgarian split squat (dumbbell)': 'bulgarian-split-squat',
    'walking lunge (dumbbell)': 'walking-lunge',
    'lunge (dumbbell)': 'walking-lunge',
    'reverse lunge (dumbbell)': 'reverse-lunge',
    'curtsy lunge (dumbbell)': 'curtsy-lunge',
    'leg extension (machine)': 'leg-extension',
    'smith machine squat': 'smith-machine-squat',
    'squat (smith machine)': 'smith-machine-squat',
    'step up (barbell)': 'barbell-step-up',
    'step up (dumbbell)': 'dumbbell-step-up',
    'air squat (bodyweight)': 'bodyweight-squat',
    'bodyweight squat (bodyweight)': 'bodyweight-squat',
    'jump squat (bodyweight)': 'jump-squat',
    'sissy squat (bodyweight)': 'sissy-squat',
    'cossack squat (bodyweight)': 'cossack-squat',
    'wall sit (bodyweight)': 'wall-sit',

    'romanian deadlift (barbell)': 'romanian-deadlift',
    'dumbbell romanian deadlift (dumbbell)': 'dumbbell-rdl',
    'romanian deadlift (dumbbell)': 'dumbbell-rdl',
    'kettlebell romanian deadlift (kettlebell)': 'kettlebell-rdl',
    'romanian deadlift (kettlebell)': 'kettlebell-rdl',
    'cable romanian deadlift (cable)': 'cable-romanian-deadlift',
    'stiff leg deadlift (barbell)': 'stiff-leg-deadlift',
    'seated leg curl (machine)': 'seated-leg-curl',
    'leg curl (seated)': 'seated-leg-curl',
    'lying leg curl (machine)': 'lying-leg-curl',
    'leg curl (lying)': 'lying-leg-curl',
    'leg curl (machine)': 'lying-leg-curl',
    'single leg curl (machine)': 'single-leg-lying-leg-curl',
    'glute ham raise (bodyweight)': 'glute-ham-raise',
    'nordic curl (bodyweight)': 'nordic-curl',
    'single leg romanian deadlift (dumbbell)': 'single-leg-rdl',

    'hip thrust (barbell)': 'barbell-hip-thrust',
    'glute bridge (bodyweight)': 'glute-bridge',
    'glute bridge (barbell)': 'barbell-glute-bridge',
    'single leg hip thrust (bodyweight)': 'single-leg-hip-thrust',
    'glute kickback (cable)': 'cable-kickback',
    'sumo deadlift (barbell)': 'sumo-deadlift',
    'sumo squat (dumbbell)': 'sumo-squat',
    'kettlebell swing (kettlebell)': 'kettlebell-swing',
    'swing (kettlebell)': 'kettlebell-swing',
    'hip abduction (machine)': 'hip-abduction-machine',
    'seated hip abduction (machine)': 'seated-hip-abduction',
    'standing cable hip abduction (cable)': 'standing-cable-hip-abduction',
    'cable pull through': 'cable-pull-through',
    'pull through (cable)': 'cable-pull-through',
    'reverse hyperextension (machine)': 'reverse-hyperextension',

    'standing calf raise (machine)': 'standing-calf-raise',
    'calf raise (machine)': 'standing-calf-raise',
    'seated calf raise (machine)': 'seated-calf-raise',
    'calf raise (seated)': 'seated-calf-raise',
    'calf extension on leg press (machine)': 'leg-press-calf-raise',
    'donkey calf raise': 'donkey-calf-raise',
    'calf raise (barbell)': 'barbell-calf-raise',
    'calf raise (smith machine)': 'smith-machine-calf-raise',
    'calf raise (dumbbell)': 'single-leg-calf-raise',
    'single leg calf raise (dumbbell)': 'single-leg-calf-raise',

    'crunch (bodyweight)': 'crunch',
    'crunch (machine)': 'ab-crunch-machine',
    'cable crunch (cable)': 'cable-crunch',
    'hanging leg raise (bodyweight)': 'hanging-leg-raise',
    'hanging knee raise (bodyweight)': 'hanging-knee-raise',
    'toes to bar (bodyweight)': 'toes-to-bar',
    'russian twist (bodyweight)': 'russian-twist',
    'russian twist (dumbbell)': 'russian-twist',
    'sit up (bodyweight)': 'decline-sit-up',
    'decline sit up (bodyweight)': 'decline-sit-up',
    'bicycle crunch (bodyweight)': 'bicycle-crunch',
    'plank (bodyweight)': 'plank',
    'side plank (bodyweight)': 'side-plank',
    'ab wheel rollout (bodyweight)': 'ab-wheel-rollout',
    'pallof press (cable)': 'pallof-press',
    'woodchopper (cable)': 'cable-woodchopper',
    'cable woodchopper': 'cable-woodchopper',
    'side bend (cable)': 'cable-side-bend',
    'landmine rotation (barbell)': 'landmine-rotation',
    'dead bug (bodyweight)': 'dead-bug',
    'hollow body hold (bodyweight)': 'hollow-body-hold',
    'captain chair leg raise (bodyweight)': 'captain-chair-leg-raise',
    'flutter kicks (bodyweight)': 'flutter-kicks',
    'v up (bodyweight)': 'v-up',
    'l sit (bodyweight)': 'l-sit',

    'wrist curl (barbell)': 'wrist-curl',
    'reverse wrist curl (barbell)': 'reverse-wrist-curl',
    'behind the back wrist curl (barbell)': 'behind-back-wrist-curl',
    'farmers walk (dumbbell)': 'farmers-carry',
    'farmer\'s walk (dumbbell)': 'farmers-carry',
    'farmer\'s carry (dumbbell)': 'farmers-carry',
    'farmers carry (dumbbell)': 'farmers-carry',
    'dead hang (bodyweight)': 'dead-hang',

    'burpee (bodyweight)': 'burpee',
    'kettlebell clean and press (kettlebell)': 'kettlebell-clean-and-press',
    'clean and press (kettlebell)': 'kettlebell-clean-and-press',
    'thruster (barbell)': 'thruster',
    'power clean (barbell)': 'power-clean',
    'clean and jerk (barbell)': 'clean-and-jerk',
    'snatch (barbell)': 'snatch',
    'kettlebell snatch (kettlebell)': 'kettlebell-snatch',
    'turkish get up (kettlebell)': 'turkish-get-up',
    'wall ball (bodyweight)': 'wall-ball',
    'man maker (dumbbell)': 'man-maker',
    'devils press (dumbbell)': 'devil-press',
    'devil\'s press (dumbbell)': 'devils-press',
    'sled push (other)': 'sled-push',
    'sled pull (other)': 'sled-pull',
    'bear crawl (bodyweight)': 'bear-crawl',
    'battle ropes': 'battle-ropes',

    'rowing machine (machine)': 'rowing-machine',
    'rower (machine)': 'rowing-machine',
    'ski erg (machine)': 'ski-erg',
    'treadmill (machine)': 'treadmill-run',
    'running (treadmill)': 'treadmill-run',
    'incline walk (treadmill)': 'incline-treadmill-walk',
    'walking (treadmill)': 'incline-treadmill-walk',
    'stationary bike': 'stationary-bike',
    'cycling (stationary)': 'stationary-bike',
    'assault bike (machine)': 'assault-bike',
    'stair master': 'stair-master',
    'stairmaster (machine)': 'stair-master',
    'elliptical (machine)': 'elliptical',
    'jump rope (bodyweight)': 'jump-rope',
    'jumping rope (bodyweight)': 'jump-rope',
    'box jump (bodyweight)': 'box-jump',
    'high knees (bodyweight)': 'high-knees',
    'jumping jacks (bodyweight)': 'jumping-jacks',
    'mountain climber (bodyweight)': 'mountain-climber'
  };

  // Pistas por palabra clave para ejercicios que no estén en el catálogo (CSV sin plantilla de Hevy).
  const MUSCLE_KEYWORDS = [
    [/bench|fly|flye|crossover|pec|chest|push ?up|dip/i, 'chest'],
    [/pulldown|pull ?up|chin ?up|row|shrug|deadlift|pullover|back ext|superman/i, 'back'],
    [/lateral raise|front raise|rear delt|reverse fly|face pull|shoulder|overhead press|arnold|upright row/i, 'shoulders'],
    [/tricep|pushdown|skull|jm press|kickback/i, 'triceps'],
    [/bicep|curl/i, 'biceps'],
    [/wrist|farmer|grip|dead hang/i, 'forearms'],
    [/squat|leg press|lunge|extension of the leg|leg extension|split squat|step up/i, 'quads'],
    [/leg curl|romanian|stiff leg|nordic|glute ham|hamstring/i, 'hamstrings'],
    [/hip thrust|glute|kickback|abduction|swing/i, 'glutes'],
    [/calf|calves/i, 'calves'],
    [/crunch|plank|ab wheel|sit up|leg raise|russian twist|hollow|pallof|woodchop|dead bug|core|abdominal/i, 'core'],
    [/rowing|treadmill|bike|cycling|stair|elliptical|jump rope|skipping|burpee|run|walk/i, 'cardio']
  ];
  const EQUIP_KEYWORDS = [
    [/\(barbell\)|barbell/i, 'Barra'],
    [/\(dumbbell\)|dumbbell/i, 'Mancuernas'],
    [/\(kettlebell\)|kettlebell/i, 'Kettlebell'],
    [/\(cable\)|cable/i, 'Polea'],
    [/\(machine\)|machine|smith|leg press/i, 'Máquina'],
    [/\(bodyweight\)|bodyweight|pull ?up|push ?up|dip|plank/i, 'Peso corporal'],
    [/band/i, 'Banda elástica']
  ];

  function norm(s) {
    return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’']/g, '\'').replace(/\s+/g, ' ').trim();
  }

  // ---------- Utilidades ----------
  function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }
  function apiError(code, message) { const e = new Error(message); e.code = code; return e; }
  function numOrNull(v) {
    if (v == null || v === '') return null;
    const n = Number(v);
    return isFinite(n) ? n : null;
  }
  function intOrNull(v) { const n = numOrNull(v); return n == null ? null : Math.round(n); }
  function isoToTs(iso) { const t = Date.parse(iso); return isFinite(t) ? t : null; }
  const MONTHS_EN = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
  // Fechas del export de Hevy: ISO, «2026-07-15 09:52», «15 Jul 2026, 09:52», «Jul 15, 2026, 9:52 AM», «15/07/2026 09:52»…
  function parseHevyDate(raw) {
    const s = String(raw == null ? '' : raw).trim();
    if (!s) return null;
    let m = /^(\d{1,2})\s+([A-Za-z]{3,})\.?\s+(\d{4})(?:[,\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/.exec(s);
    if (m) {
      const mo = MONTHS_EN[m[2].slice(0, 3).toLowerCase()];
      if (mo != null) {
        const d = new Date(Number(m[3]), mo, Number(m[1]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0));
        if (isFinite(d.getTime())) return d.getTime();
      }
    }
    // Formato del export web de Hevy en inglés: «Jul 15, 2026, 9:52 AM».
    m = /^([A-Za-z]{3,})\.?\s+(\d{1,2}),?\s+(\d{4})(?:[,\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*([AaPp][Mm])?)?/.exec(s);
    if (m) {
      const mo = MONTHS_EN[m[1].slice(0, 3).toLowerCase()];
      if (mo != null) {
        let hr = Number(m[4] || 0);
        const ap = m[7] ? m[7].toLowerCase() : '';
        if (ap === 'pm' && hr < 12) hr += 12;
        if (ap === 'am' && hr === 12) hr = 0;
        const d = new Date(Number(m[3]), mo, Number(m[2]), hr, Number(m[5] || 0), Number(m[6] || 0));
        if (isFinite(d.getTime())) return d.getTime();
      }
    }
    m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[ T,]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(s);
    if (m) {
      const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0));
      if (isFinite(d.getTime())) return d.getTime();
    }
    m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})(?:[,\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?$/.exec(s);
    if (m) {
      const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]), Number(m[4] || 0), Number(m[5] || 0), Number(m[6] || 0));
      if (isFinite(d.getTime())) return d.getTime();
    }
    const t = Date.parse(s);
    return isFinite(t) ? t : null;
  }
  function mapSetType(t) {
    if (t === 'warmup') return 'warmup';
    if (t === 'failure') return 'failure';
    if (t === 'dropset' || t === 'drop') return 'drop';
    return 'normal';
  }
  function shortHash(str) {
    let h = 5381;
    for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  function bridge() {
    const app = window.ForgeApp;
    if (!app) throw apiError('bridge', 'Forge aún no está listo. Cierra y vuelve a abrir la app.');
    return app;
  }

  // ---------- Cliente HTTP ----------
  async function apiFetch(path, key, opts) {
    opts = opts || {};
    const retries = opts.retries == null ? 3 : opts.retries;
    let wait = 1400;
    for (let attempt = 0; ; attempt++) {
      let res;
      try {
        res = await fetch(API_BASE + path, {
          method: 'GET',
          headers: { 'api-key': key, 'Accept': 'application/json' }
        });
      } catch (e) {
        if (attempt < retries) { await sleep(wait); wait *= 2; continue; }
        throw apiError('network', 'Sin conexión con Hevy. Revisa tu internet e inténtalo otra vez.');
      }
      if (res.status === 401) throw apiError('invalid_key', 'La clave API no es válida. Copia de nuevo tu clave desde hevy.com/settings?developer (requiere Hevy Pro).');
      if (res.status === 403) {
        let t = ''; try { t = await res.text(); } catch (e) { /* nada */ }
        throw apiError('forbidden', /limit/i.test(t) ? 'Hevy rechazó la petición por un límite de tu cuenta (403).' : 'Hevy denegó el acceso con esta clave (403).');
      }
      if (res.status === 429 || res.status >= 500) {
        if (attempt < retries) { await sleep(wait + Math.floor(Math.random() * 500)); wait *= 2; continue; }
        throw apiError(res.status === 429 ? 'rate' : 'server', res.status === 429 ? 'Hevy limitó las peticiones (429). Espera unos minutos y vuelve a intentar.' : 'Hevy tuvo un error temporal (' + res.status + '). Inténtalo de nuevo en un momento.');
      }
      if (!res.ok) throw apiError('http', 'Hevy respondió con error ' + res.status + '.');
      try { return await res.json(); } catch (e) { throw apiError('parse', 'Hevy devolvió una respuesta inesperada.'); }
    }
  }

  async function getAll(path, pluralKey, key, pageSize) {
    const out = [];
    let page = 1, pageCount = 1;
    const sep = path.indexOf('?') === -1 ? '?' : '&';
    while (page <= pageCount && page <= 400) {
      const j = await apiFetch(path + sep + 'page=' + page + '&pageSize=' + pageSize, key);
      const arr = j && Array.isArray(j[pluralKey]) ? j[pluralKey] : [];
      arr.forEach(x => out.push(x));
      pageCount = Number(j && j.page_count) || 0;
      if (!arr.length || page >= pageCount) break;
      page++;
    }
    return out;
  }

  // ---------- Resolución de ejercicios ----------
  let lookupCache = null;
  function buildLookup(app) {
    const key = String(app.getData().customExercises.length) + ':' + String(app.allExercises().length);
    if (lookupCache && lookupCache.key === key) return lookupCache;
    const byEn = {}, byName = {}, byId = {};
    app.allExercises().forEach(e => {
      byId[e.id] = e;
      byName[norm(e.name)] = e.id;
      if (e.en) {
        const en = norm(e.en);
        if (!(en in byEn)) byEn[en] = e.id;
        const base = en.replace(/\s*\([^)]*\)\s*$/, '').trim();
        if (base && !(base in byEn)) byEn[base] = e.id;
      }
    });
    lookupCache = { key: key, byEn: byEn, byName: byName, byId: byId };
    return lookupCache;
  }

  function guessMuscle(title) {
    const t = norm(title);
    for (let i = 0; i < MUSCLE_KEYWORDS.length; i++) if (MUSCLE_KEYWORDS[i][0].test(t)) return MUSCLE_KEYWORDS[i][1];
    return 'fullbody';
  }
  function guessEquipment(title, fallback) {
    const t = norm(title);
    for (let i = 0; i < EQUIP_KEYWORDS.length; i++) if (EQUIP_KEYWORDS[i][0].test(t)) return EQUIP_KEYWORDS[i][1];
    return fallback || 'Otro';
  }

  // Devuelve el id de ejercicio de Forge para un título de Hevy. Si no existe, crea un ejercicio personalizado.
  function resolveTitle(title, data, app, opts) {
    opts = opts || {};
    const lk = buildLookup(app);
    const t = norm(title);
    if (!t) return null;
    if (TITLE_ALIASES[t]) return TITLE_ALIASES[t];
    const base = t.replace(/\s*\([^)]*\)\s*$/, '').trim();
    if (TITLE_ALIASES[base]) return TITLE_ALIASES[base];
    if (lk.byEn[t]) return lk.byEn[t];
    if (lk.byEn[base]) return lk.byEn[base];
    if (lk.byName[t]) return lk.byName[t];
    if (lk.byName[base]) return lk.byName[base];
    // ¿Ya se creó antes como ejercicio personalizado con ese título?
    const cleanTitle = String(title || '').replace(/\s+/g, ' ').trim().slice(0, 50);
    if (!cleanTitle) return null;
    const existing = data.customExercises.find(e => norm(e.name) === t);
    if (existing) return existing.id;
    const muscle = MUSCLE_FROM_HEVY[opts.primary] || guessMuscle(cleanTitle);
    const equipment = (opts.equipment && EQUIP_FROM_HEVY[opts.equipment]) || guessEquipment(cleanTitle, 'Otro');
    const id = 'hevy-' + shortHash(t);
    if (!data.customExercises.some(e => e.id === id)) {
      data.customExercises.push({ id: id, name: cleanTitle, muscle: muscle, equipment: equipment, custom: true });
      lookupCache = null;
      app.rebuildIndex();
    }
    return id;
  }

  // ---------- Mapeo de objetos de Hevy ----------
  function mapHevySet(s) {
    const out = {
      weight: numOrNull(s && s.weight_kg) || 0,
      reps: intOrNull(s && s.reps) || 0,
      done: true,
      type: mapSetType(s && s.type)
    };
    const rpe = numOrNull(s && s.rpe);
    if (rpe != null) out.rpe = rpe;
    const dur = intOrNull(s && s.duration_seconds);
    if (dur != null) out.duration = dur;
    const dist = numOrNull(s && s.distance_meters);
    if (dist != null) out.distance = Math.round(dist);
    const cm = numOrNull(s && s.custom_metric);
    if (cm != null) out.custom = cm;
    return out;
  }

  function mapHevyWorkout(hw, data, app, resolveOpts) {
    const startedAt = isoToTs(hw.start_time) || Date.now();
    let finishedAt = isoToTs(hw.end_time);
    if (finishedAt == null || finishedAt < startedAt) finishedAt = startedAt + 3600000;
    const exercises = [];
    (Array.isArray(hw.exercises) ? hw.exercises : []).forEach(ex => {
      const exId = resolveTitle(ex.title || '', data, app, (resolveOpts && resolveOpts[String(ex.exercise_template_id)]) || {});
      if (!exId) return;
      const sets = (Array.isArray(ex.sets) ? ex.sets : []).map(mapHevySet).filter(s => s.reps > 0 || s.duration > 0 || s.distance > 0);
      if (!sets.length) return;
      exercises.push({
        exerciseId: exId,
        notes: ex.notes ? String(ex.notes).slice(0, 240) : '',
        supersetId: ex.superset_id != null && ex.superset_id !== '' ? Number(ex.superset_id) : null,
        sets: sets
      });
    });
    return {
      id: 'hevy_' + String(hw.id),
      hevyId: String(hw.id),
      source: 'hevy',
      hevyUpdatedAt: String(hw.updated_at || hw.created_at || ''),
      hevyRoutineId: hw.routine_id != null ? String(hw.routine_id) : null,
      name: String(hw.title || 'Entrenamiento').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Entrenamiento',
      description: hw.description ? String(hw.description).slice(0, 600) : '',
      routineId: null,
      startedAt: startedAt,
      finishedAt: finishedAt,
      exercises: exercises
    };
  }

  function mapRoutineExercises(list, data, app, tplInfo) {
    const out = [];
    (Array.isArray(list) ? list : []).forEach(ex => {
      const exId = resolveTitle(ex.title || '', data, app, (tplInfo && tplInfo[String(ex.exercise_template_id)]) || {});
      if (!exId) return;
      const sets = Array.isArray(ex.sets) ? ex.sets : [];
      let maxReps = 0, sum = 0, count = 0;
      const hevySets = sets.map(s => {
        const rr = s.rep_range || null;
        const r = rr ? (intOrNull(rr.end) || intOrNull(rr.start)) : intOrNull(s.reps);
        if (r && r > maxReps) maxReps = r;
        if (r) { sum += r; count++; }
        return {
          type: mapSetType(s.type),
          reps: r || 0,
          minReps: rr ? intOrNull(rr.start) : null,
          maxReps: rr ? intOrNull(rr.end) : null,
          weightKg: numOrNull(s.weight_kg)
        };
      });
      const item = {
        exerciseId: exId,
        sets: Math.max(1, sets.length || 1),
        reps: Math.max(1, Math.min(100, maxReps || Math.round(sum / Math.max(1, count)) || 10)),
        notes: ex.notes ? String(ex.notes).slice(0, 240) : '',
        restSeconds: intOrNull(ex.rest_seconds),
        supersetId: ex.superset_id != null && ex.superset_id !== '' ? Number(ex.superset_id) : null
      };
      if (sets.length) item.hevySets = hevySets;
      out.push(item);
    });
    return out;
  }

  // ---------- Medidas corporales ----------
  const MEASURE_FIELDS = [
    ['weight_kg', 'weight'], ['fat_percent', 'fat'], ['lean_mass_kg', 'leanMass'],
    ['neck_cm', 'neck'], ['shoulder_cm', 'shoulder'], ['chest_cm', 'chest'],
    ['left_bicep_cm', 'leftBicep'], ['right_bicep_cm', 'rightBicep'],
    ['left_forearm_cm', 'leftForearm'], ['right_forearm_cm', 'rightForearm'],
    ['abdomen', 'abdomen'], ['waist', 'waist'], ['hips', 'hips'],
    ['left_thigh', 'leftThigh'], ['right_thigh', 'rightThigh'],
    ['left_calf', 'leftCalf'], ['right_calf', 'rightCalf']
  ];

  function mergeMeasurement(data, m) {
    const date = String(m.date || '').slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    let entry = data.bodyweight.find(b => b.date === date);
    if (!entry) { entry = { id: 'hevy_bm_' + date, date: date, weight: 0 }; data.bodyweight.push(entry); }
    let any = false;
    MEASURE_FIELDS.forEach(pair => {
      const v = numOrNull(m[pair[0]]);
      if (v == null) {
        if (pair[1] !== 'weight' && entry[pair[1]] != null) delete entry[pair[1]];
        return;
      }
      if (pair[1] === 'weight') { entry.weight = round4(v); any = true; }
      else { entry[pair[1]] = round4(v); any = true; }
    });
    entry.hevy = true;
    return any || !!(entry.weight > 0);
  }
  function round4(n) { return Math.round(n * 10000) / 10000; }

  // ---------- Sincronización completa ----------
  let syncing = false;
  let lastSyncPromise = null;
  let testingKey = false;

  async function runSync(opts) {
    opts = opts || {};
    const app = bridge();
    const data = app.getData();
    const startedAt = Date.now();
    if (!data.settings.hevy) data.settings.hevy = { apiKey: '', auto: true, lastSyncAt: 0, lastResult: null };
    if (!data.hevy || typeof data.hevy !== 'object') data.hevy = { templates: {}, count: 0, lastEventsCheck: 0 };
    if (!data.hevy.templates || typeof data.hevy.templates !== 'object') data.hevy.templates = {};
    const key = String(opts.key != null ? opts.key : data.settings.hevy.apiKey || '').trim();
    if (!key) throw apiError('nokey', 'Pega tu clave API de Hevy para sincronizar.');
    const progress = typeof opts.onProgress === 'function' ? opts.onProgress : function () {};
    const summary = { workouts: 0, added: 0, updated: 0, removed: 0, routines: 0, folders: 0, templates: 0, measurements: 0, createdExercises: 0, count: 0 };

    try {
      progress({ phase: 'auth' });
      const cnt = await apiFetch('/workouts/count', key);
      summary.count = Number(cnt && cnt.workout_count) || 0;

      progress({ phase: 'templates' });
      const templates = await getAll('/exercise_templates', 'exercise_templates', key, 100);
      const tplMap = data.hevy.templates && typeof data.hevy.templates === 'object' ? data.hevy.templates : {};
      const tplInfo = {};
      const customBefore = data.customExercises.length;
      templates.forEach(t => {
        if (!t || !t.id) return;
        tplInfo[String(t.id)] = { primary: t.primary_muscle_group || 'other', equipment: t.equipment || 'other' };
        const prev = tplMap[String(t.id)];
        let forgeId = prev && prev.forgeId;
        if (!forgeId || !app.getExercise(forgeId)) forgeId = resolveTitle(t.title || '', data, app, tplInfo[String(t.id)]);
        tplMap[String(t.id)] = { title: String(t.title || ''), primary: t.primary_muscle_group || 'other', equipment: t.equipment || 'other', forgeId: forgeId || null, isCustom: !!t.is_custom };
      });
      data.hevy.templates = tplMap;
      summary.templates = templates.length;
      summary.createdExercises = data.customExercises.length - customBefore;

      // --- Rutinas y carpetas ---
      progress({ phase: 'routines' });
      let routines = [], folders = [];
      try {
        folders = await getAll('/routine_folders', 'routine_folders', key, 10);
        routines = await getAll('/routines', 'routines', key, 10);
      } catch (e) {
        if (e.code === 'invalid_key') throw e;
        routines = []; folders = null; // si falla, no tocamos rutinas locales
      }
      if (folders) {
        if (!Array.isArray(data.routineFolders)) data.routineFolders = [];
        const seenFolders = {};
        folders.slice().sort((a, b) => (Number(a.index) || 0) - (Number(b.index) || 0)).forEach(hf => {
          if (!hf || hf.id == null) return;
          const hid = String(hf.id);
          seenFolders[hid] = true;
          let f = data.routineFolders.find(x => x.hevyId === hid);
          if (!f) { f = { id: 'hf_' + hid, hevyId: hid, title: '', index: 0 }; data.routineFolders.push(f); }
          f.title = String(hf.title || 'Carpeta').slice(0, 50);
          f.index = Number(hf.index) || 0;
        });
        data.routineFolders = data.routineFolders.filter(f => !f.hevyId || seenFolders[f.hevyId]);
        data.routineFolders.sort((a, b) => (Number(a.index) || 0) - (Number(b.index) || 0));

        const seenRoutines = {};
        routines.forEach(hr => {
          if (!hr || !hr.id) return;
          const hid = String(hr.id);
          seenRoutines[hid] = true;
          const folder = hr.folder_id != null ? data.routineFolders.find(f => f.hevyId === String(hr.folder_id)) : null;
          const mapped = mapRoutineExercises(hr.exercises, data, app, tplInfo);
          if (!mapped.length) return;
          let r = data.routines.find(x => x.hevyId === hid);
          if (!r) { r = { id: 'hr_' + hid, hevyId: hid, createdAt: isoToTs(hr.created_at) || Date.now(), description: '' }; data.routines.push(r); }
          r.name = String(hr.title || 'Rutina').replace(/\s+/g, ' ').trim().slice(0, 40) || 'Rutina';
          r.folderId = folder ? folder.id : null;
          r.exercises = mapped;
          r.source = 'hevy';
          r.updatedAt = hr.updated_at || '';
        });
        // Rutinas que venían de Hevy y ya no están en Hevy: se eliminan. Las locales se conservan.
        data.routines = data.routines.filter(r => !r.hevyId || seenRoutines[r.hevyId]);
        summary.routines = routines.length;
        summary.folders = folders.length;
      }

      // --- Entrenamientos ---
      progress({ phase: 'workouts' });
      const rawWorkouts = await getAll('/workouts', 'workouts', key, 10);
      const mapped = rawWorkouts.map(hw => mapHevyWorkout(hw, data, app, tplInfo)).filter(w => w.exercises.length);
      // enlazar rutina de origen
      mapped.forEach(w => {
        if (w.hevyRoutineId) {
          const r = data.routines.find(x => x.hevyId === w.hevyRoutineId);
          if (r) w.routineId = r.id;
        }
        delete w.hevyRoutineId;
      });
      const byHevyId = {};
      data.workouts.forEach(w => { if (w.hevyId) byHevyId[w.hevyId] = w; });
      const incomingIds = {};
      let added = 0, updated = 0, removed = 0;
      mapped.forEach(mw => {
        incomingIds[mw.hevyId] = true;
        const existing = byHevyId[mw.hevyId];
        if (existing) {
          const idx = data.workouts.indexOf(existing);
          if (existing.hevyUpdatedAt !== mw.hevyUpdatedAt || JSON.stringify(existing.exercises) !== JSON.stringify(mw.exercises) || existing.name !== mw.name || existing.startedAt !== mw.startedAt || (existing.description || '') !== (mw.description || '')) updated++;
          data.workouts[idx] = mw;
        } else {
          // ¿Era un entrenamiento importado antes por CSV? Se adopta para no duplicar.
          const dupIdx = data.workouts.findIndex(w => !w.hevyId && Math.abs(w.startedAt - mw.startedAt) < 120000 && norm(w.name) === norm(mw.name));
          if (dupIdx >= 0) { data.workouts[dupIdx] = mw; updated++; }
          else { data.workouts.push(mw); added++; }
        }
      });
      data.workouts = data.workouts.filter(w => {
        if (w.hevyId && !incomingIds[w.hevyId]) { removed++; return false; }
        return true;
      });
      data.workouts.sort((a, b) => b.startedAt - a.startedAt);
      summary.workouts = mapped.length; summary.added = added; summary.updated = updated; summary.removed = removed;

      // --- Medidas corporales ---
      progress({ phase: 'measurements' });
      let measurements = [];
      try { measurements = await getAll('/body_measurements', 'body_measurements', key, 10); }
      catch (e) { if (e.code === 'invalid_key') throw e; measurements = null; }
      if (measurements) {
        const seenDates = {};
        measurements.forEach(m => { if (mergeMeasurement(data, m)) seenDates[String(m.date).slice(0, 10)] = true; });
        // entradas marcadas como de Hevy que ya no existen en Hevy
        data.bodyweight = data.bodyweight.filter(b => !b.hevy || seenDates[b.date]);
        summary.measurements = measurements.length;
      }
      data.bodyweight.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
      data.hevy.count = summary.count;
      // Los eventos se pedirán desde un poco antes de iniciar el sync; el solapamiento se deduplica por hevyId.
      data.hevy.lastEventsCheck = startedAt - 60000;
    } catch (e) {
      throw e;
    }

    data.settings.hevy = data.settings.hevy || {};
    data.settings.hevy.apiKey = key;
    data.settings.hevy.lastSyncAt = Date.now();
    data.settings.hevy.lastError = null;
    data.settings.hevy.lastResult = summary;
    data.settings.hevy.lastErrorAttempt = 0;
    app.commit();
    return summary;
  }

  function buildTplInfo(data) {
    const info = {};
    const tpl = (data.hevy && data.hevy.templates) || {};
    Object.keys(tpl).forEach(k => { info[k] = { primary: tpl[k].primary || 'other', equipment: tpl[k].equipment || 'other' }; });
    return info;
  }

  // Aplica un workout ya mapeado (misma lógica que el sync completo). Devuelve true si hubo cambios.
  function upsertMappedWorkout(data, mw) {
    if (mw.hevyRoutineId) {
      const r = data.routines.find(x => x.hevyId === mw.hevyRoutineId);
      if (r) mw.routineId = r.id;
    }
    delete mw.hevyRoutineId;
    const idx = data.workouts.findIndex(w => w.hevyId === mw.hevyId);
    if (idx >= 0) {
      const prev = data.workouts[idx];
      const changed = prev.hevyUpdatedAt !== mw.hevyUpdatedAt || JSON.stringify(prev.exercises) !== JSON.stringify(mw.exercises) ||
        prev.name !== mw.name || prev.startedAt !== mw.startedAt || (prev.description || '') !== (mw.description || '') ||
        prev.finishedAt !== mw.finishedAt || (prev.routineId || null) !== (mw.routineId || null);
      data.workouts[idx] = mw;
      return changed;
    }
    const dupIdx = data.workouts.findIndex(w => !w.hevyId && Math.abs(w.startedAt - mw.startedAt) < 120000 && norm(w.name) === norm(mw.name));
    if (dupIdx >= 0) { data.workouts[dupIdx] = mw; return true; }
    data.workouts.push(mw);
    return true;
  }

  // ---------- Sincronización en vivo (feed de eventos + refresco periódico) ----------
  let liveTimer = null;
  let liveFullAt = 0;       // última resincronización completa
  let liveBackoffUntil = 0; // tras 429/red, esperar antes de volver a sondear
  let lastKickAt = 0;

  async function syncEvents() {
    const app = bridge();
    const data = app.getData();
    if (!data.hevy) data.hevy = { templates: {}, count: 0, lastEventsCheck: 0 };
    const st = data.settings.hevy || {};
    const key = String(st.apiKey || '').trim();
    if (!key || st.auto === false || syncing) return null;
    const startedAt = Date.now();
    const sinceTs = (data.hevy && Number(data.hevy.lastEventsCheck)) || Number(st.lastSyncAt) || (startedAt - 30 * 86400000);
    const since = new Date(sinceTs).toISOString();
    const events = [];
    let page = 1, pageCount = 1;
    while (page <= pageCount && page <= 30) {
      const j = await apiFetch('/workouts/events?since=' + encodeURIComponent(since) + '&pageSize=10&page=' + page, key, { retries: 1 });
      const arr = j && Array.isArray(j.events) ? j.events : [];
      arr.forEach(ev => events.push(ev));
      pageCount = Number(j && j.page_count) || 0;
      if (!arr.length || page >= pageCount) break;
      page++;
    }
    if (!events.length) {
      data.hevy.lastEventsCheck = startedAt;
      app.save();
      return { live: true, checked: true, changed: 0 };
    }
    const tplInfo = buildTplInfo(data);
    let updated = 0, added = 0, removed = 0;
    let changedExercises = false;
    events.forEach(ev => {
      if (!ev || typeof ev !== 'object') return;
      if (ev.type === 'deleted' && ev.id != null) {
        const before = data.workouts.length;
        data.workouts = data.workouts.filter(w => w.hevyId !== String(ev.id));
        removed += before - data.workouts.length;
        return;
      }
      if (ev.type === 'updated' && ev.workout) {
        const mw = mapHevyWorkout(ev.workout, data, app, tplInfo);
        if (!mw.exercises.length) return;
        const customBefore = data.customExercises.length;
        const existed = data.workouts.some(w => w.hevyId === mw.hevyId);
        if (upsertMappedWorkout(data, mw)) { if (existed) updated++; else added++; }
        if (data.customExercises.length !== customBefore) changedExercises = true;
      }
    });
    data.workouts.sort((a, b) => b.startedAt - a.startedAt);
    data.hevy.lastEventsCheck = startedAt;
    if (added || updated || removed) data.hevy.count = data.workouts.filter(w => w.hevyId).length;
    const summary = { live: true, checked: true, changed: added + updated + removed, added: added, updated: updated, removed: removed };
    if (changedExercises) app.rebuildIndex();
    if (added || updated || removed) {
      app.commit();
      st.lastSyncAt = Date.now();
      data.settings.hevy.lastSyncAt = st.lastSyncAt;
      data.settings.hevy.lastResult = { workouts: data.workouts.length, added: added, updated: updated, removed: removed, routines: 0, folders: 0, templates: 0, measurements: 0, count: data.hevy.count || 0 };
      app.save();
      if (app.syncFinished) app.syncFinished(summary);
    } else {
      app.save();
    }
    return summary;
  }

  async function liveTick() {
    const app = window.ForgeApp;
    if (!app || syncing || testingKey) return;
    const data = app.getData();
    const st = data.settings.hevy || {};
    if (!String(st.apiKey || '').trim() || st.auto === false) return;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    const now = Date.now();
    if (now < liveBackoffUntil) return;
    try {
      const lastFull = liveFullAt || Number(st.lastSyncAt) || 0;
      if (now - lastFull >= LIVE_FULL_MS) {
        liveFullAt = now;
        await sync({ key: st.apiKey, quiet: true, isAuto: true, live: true });
      } else {
        await syncEvents();
      }
    } catch (e) {
      const code = e && e.code;
      if (code === 'rate' || code === 'network' || code === 'server') liveBackoffUntil = Date.now() + 60000;
      else if (code === 'invalid_key' || code === 'forbidden') {
        liveBackoffUntil = Date.now() + 10 * 60000;
        try {
          data.settings.hevy.lastError = { message: String(e.message || 'Error de acceso a Hevy'), code: String(code), at: Date.now() };
          app.save();
        } catch (x) { /* nada */ }
      }
    }
  }

  // Arranque al abrir/reanudar la app: si los datos están viejos, sincroniza ya.
  async function kick() {
    const app = window.ForgeApp;
    if (!app || syncing) return;
    const data = app.getData();
    const st = data.settings.hevy || {};
    const key = String(st.apiKey || '').trim();
    if (!key || st.auto === false) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return;
    const now = Date.now();
    if (now < liveBackoffUntil) return;
    if (now - lastKickAt < 3000) return;
    lastKickAt = now;
    const lastFull = Number(st.lastSyncAt) || 0;
    try {
      if (now - lastFull >= LIVE_FULL_MS) {
        liveFullAt = now;
        await sync({ key: key, quiet: true, isAuto: true, live: true });
      } else if (now - (Number(data.hevy && data.hevy.lastEventsCheck) || 0) >= LIVE_EVENTS_MS) {
        await syncEvents();
      }
    } catch (e) { /* el próximo tick reintenta */ }
  }

  function startLive() {
    if (liveTimer) return;
    liveTimer = setInterval(() => { liveTick(); }, LIVE_EVENTS_MS);
  }

  function sync(opts) {
    if (syncing) return lastSyncPromise || Promise.resolve(null);
    opts = opts || {};
    syncing = true;
    const app = window.ForgeApp;
    if (app && app.getState) app.getState().hevyBusy = true;
    lastSyncPromise = runSync(opts).then(res => {
      syncing = false;
      res.live = !!opts.live;
      res.isAuto = !!opts.isAuto;
      res.quiet = !!opts.quiet;
      if (app && app.getState) app.getState().hevyBusy = false;
      if (app && app.syncFinished) app.syncFinished(res);
      return res;
    }).catch(err => {
      syncing = false;
      if (app && app.getState) app.getState().hevyBusy = false;
      try {
        if (app) {
          const d = app.getData();
          if (d.settings.hevy) {
            d.settings.hevy.lastError = { message: String(err && err.message || 'Error desconocido'), code: String(err && err.code || 'error'), at: Date.now() };
            d.settings.hevy.lastErrorAttempt = Date.now();
            app.save();
          }
        }
      } catch (e) { /* nada */ }
      if (err && typeof err === 'object') { err.quiet = !!opts.quiet; err.code = err.code || 'error'; }
      if (app && app.syncFinished) app.syncFinished(null, err);
      throw err;
    });
    return lastSyncPromise;
  }

  async function autoSync() {
    const app = window.ForgeApp;
    if (!app || syncing) return null;
    const d = app.getData();
    const st = d.settings.hevy || {};
    const key = String(st.apiKey || '').trim();
    if (!key || st.auto === false) return null;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return null;
    const now = Date.now();
    if (now - (st.lastSyncAt || 0) < AUTO_MAX_AGE_MS && now - (Number(d.hevy && d.hevy.lastEventsCheck) || 0) < AUTO_MAX_AGE_MS) return null;
    try {
      return await sync({ key: key, quiet: true, isAuto: true, live: true });
    } catch (e) {
      return null;
    }
  }

  async function testKey(key) {
    const k = String(key || '').trim();
    if (!k) throw apiError('nokey', 'Pega tu clave API de Hevy.');
    testingKey = true;
    try {
      const cnt = await apiFetch('/workouts/count', k, { retries: 1 });
      return Number(cnt && cnt.workout_count) || 0;
    } finally {
      testingKey = false;
    }
  }

  // ---------- CSV ----------
  function detectDelimiter(line) {
    let best = ',', bestN = -1;
    [',', ';', '\t'].forEach(d => {
      let n = 0, q = false;
      for (let i = 0; i < line.length; i++) {
        const c = line[i];
        if (c === '"') q = !q; else if (!q && c === d) n++;
      }
      if (n > bestN) { bestN = n; best = d; }
    });
    return best;
  }

  function parseCsv(text) {
    let s = String(text || '');
    if (s.charCodeAt(0) === 0xFEFF) s = s.slice(1);
    const firstLine = s.split(/\r?\n/)[0] || '';
    const delim = detectDelimiter(firstLine);
    const rows = [];
    let row = [], field = '', inQ = false;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (inQ) {
        if (c === '"') {
          if (s[i + 1] === '"') { field += '"'; i++; } else inQ = false;
        } else field += c;
      } else if (c === '"') inQ = true;
      else if (c === delim) { row.push(field); field = ''; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && s[i + 1] === '\n') i++;
        row.push(field); field = '';
        if (row.length > 1 || (row[0] && row[0].trim() !== '')) rows.push(row);
        row = [];
      } else field += c;
    }
    if (field !== '' || row.length) { row.push(field); if (row.length > 1 || (row[0] && row[0].trim() !== '')) rows.push(row); }
    if (!rows.length) return { headers: [], records: [] };
    const headers = rows[0].map(h => norm(h).replace(/\s+/g, '_'));
    const records = [];
    for (let r = 1; r < rows.length; r++) {
      const rec = {};
      headers.forEach((h, i) => { rec[h] = rows[r][i] != null ? rows[r][i] : ''; });
      records.push(rec);
    }
    return { headers: headers, records: records };
  }

  function pickCol(rec, names) {
    for (let i = 0; i < names.length; i++) if (rec[names[i]] != null && rec[names[i]] !== '') return rec[names[i]];
    return '';
  }

  function importWorkoutsCsv(text, opts) {
    opts = opts || {};
    const app = bridge();
    const data = app.getData();
    let removed = 0;
    if (opts.replace) {
      const before = data.workouts.length;
      data.workouts = data.workouts.filter(w => !(w.hevyId || w.source === 'hevy' || w.source === 'csv' || w.csvKey));
      removed = before - data.workouts.length;
    }
    const parsed = parseCsv(text);
    const recs = parsed.records;
    if (!recs.length) throw apiError('csv', 'El CSV no tiene filas de entrenamientos.');
    const needTitle = parsed.headers.some(h => /exercise_title|exercise|title/.test(h));
    if (!needTitle && !parsed.headers.some(h => /start_time/.test(h))) throw apiError('csv', 'El archivo no parece el CSV de entrenamientos de Hevy.');
    const groups = [], byKey = {};
    recs.forEach(rec => {
      const title = pickCol(rec, ['title', 'workout_title']) || 'Entrenamiento';
      const start = pickCol(rec, ['start_time', 'start']) || '';
      const end = pickCol(rec, ['end_time', 'end']) || '';
      const exTitle = pickCol(rec, ['exercise_title', 'exercise']) || '';
      if (!start && !exTitle) return;
      const key = norm(title) + '|' + start + '|' + end;
      let g = byKey[key];
      if (!g) { g = byKey[key] = { key: key, title: title, start: start, end: end, description: pickCol(rec, ['description']), exercises: [], exMap: {} }; groups.push(g); }
      if (!exTitle) return;
      const ssRaw = pickCol(rec, ['superset_id', 'supersets_id']);
      const ss = ssRaw === '' || /^null$/i.test(String(ssRaw)) ? null : (numOrNull(ssRaw));
      let ex = g.exMap[exTitle + (ss == null ? '' : '|' + ss)];
      if (!ex) {
        const notes = pickCol(rec, ['exercise_notes', 'notes']);
        ex = g.exMap[exTitle + (ss == null ? '' : '|' + ss)] = { title: exTitle, notes: notes, supersetId: ss, sets: [] };
        g.exercises.push(ex);
      }
      if (!ex.notes) ex.notes = pickCol(rec, ['exercise_notes', 'notes']);
      const setType = mapSetType(norm(pickCol(rec, ['set_type', 'type'])));
      let weightKg = numOrNull(pickCol(rec, ['weight_kg']));
      if (weightKg == null) { const lb = numOrNull(pickCol(rec, ['weight_lbs'])); if (lb != null) weightKg = lb * KG_PER_LB; }
      let distM = null;
      const dk = numOrNull(pickCol(rec, ['distance_km'])); if (dk != null) distM = Math.round(dk * 1000);
      else { const dm = numOrNull(pickCol(rec, ['distance_miles', 'distance_mi'])); if (dm != null) distM = Math.round(dm * 1609.344); }
      const reps = intOrNull(pickCol(rec, ['reps'])) || 0;
      const dur = intOrNull(pickCol(rec, ['duration_seconds', 'duration'])) ;
      const rpe = numOrNull(pickCol(rec, ['rpe']));
      const set = { weight: round4(weightKg || 0), reps: reps, done: true, type: setType };
      if (rpe != null) set.rpe = rpe;
      if (dur != null) set.duration = dur;
      if (distM != null) set.distance = distM;
      if (set.reps > 0 || set.duration > 0 || set.distance > 0 || set.weight > 0) ex.sets.push(set);
    });

    let added = 0, updated = 0, setCount = 0;
    groups.forEach(g => {
      if (!g.exercises.length) return;
      const startedAt = parseHevyDate(g.start) || Date.now();
      let finishedAt = parseHevyDate(g.end);
      if (finishedAt == null || finishedAt < startedAt) finishedAt = startedAt + 3600000;
      const ck = 'csv_' + shortHash(g.key);
      const exercises = g.exercises.filter(e => e.sets.length).map(e => ({
        exerciseId: resolveTitle(e.title, data, app, {}),
        notes: String(e.notes || '').slice(0, 240),
        supersetId: e.supersetId != null ? Number(e.supersetId) : null,
        sets: e.sets
      })).filter(e => e.exerciseId);
      if (!exercises.length) return;
      exercises.forEach(e => { setCount += e.sets.length; });
      const w = {
        id: 'csv_' + shortHash(g.key), csvKey: ck, source: 'csv',
        name: String(g.title || 'Entrenamiento').replace(/\s+/g, ' ').trim().slice(0, 80),
        description: String(g.description || '').slice(0, 600),
        routineId: null, startedAt: startedAt, finishedAt: finishedAt, exercises: exercises
      };
      const idx = data.workouts.findIndex(x => x.csvKey === ck || x.id === w.id);
      if (idx >= 0) { data.workouts[idx] = Object.assign({}, data.workouts[idx], w, { hevyId: data.workouts[idx].hevyId || null }); updated++; }
      else { data.workouts.push(w); added++; }
    });
    data.workouts.sort((a, b) => b.startedAt - a.startedAt);
    app.commit();
    return { workouts: groups.length, added: added, updated: updated, sets: setCount, removed: removed };
  }

  const MEASURE_COL_ALIASES = {
    weight: 'weight', weight_kg: 'weight', weight_lbs: 'weight', weight_lb: 'weight', peso: 'weight',
    fat_percent: 'fat', fat: 'fat', body_fat: 'fat', body_fat_percent: 'fat', grasa: 'fat',
    lean_mass_kg: 'leanMass', lean_mass: 'leanMass', lean_mass_lbs: 'leanMass',
    neck_cm: 'neck', neck: 'neck', cuello: 'neck',
    shoulder_cm: 'shoulder', shoulders_cm: 'shoulder', shoulder: 'shoulder', shoulders: 'shoulder', hombros: 'shoulder',
    chest_cm: 'chest', chest: 'chest', pecho: 'chest',
    left_bicep_cm: 'leftBicep', left_biceps_cm: 'leftBicep', left_bicep: 'leftBicep', bicep_left: 'leftBicep',
    right_bicep_cm: 'rightBicep', right_biceps_cm: 'rightBicep', right_bicep: 'rightBicep', bicep_right: 'rightBicep',
    left_forearm_cm: 'leftForearm', left_forearm: 'leftForearm', forearm_left: 'leftForearm',
    right_forearm_cm: 'rightForearm', right_forearm: 'rightForearm', forearm_right: 'rightForearm',
    abdomen_cm: 'abdomen', abdomen: 'abdomen',
    waist_cm: 'waist', waist: 'waist', cintura: 'waist',
    hips_cm: 'hips', hips: 'hips', hip_cm: 'hips', cadera: 'hips',
    left_thigh_cm: 'leftThigh', left_thigh: 'leftThigh', thigh_left: 'leftThigh', left_quad_cm: 'leftThigh',
    right_thigh_cm: 'rightThigh', right_thigh: 'rightThigh', thigh_right: 'rightThigh', right_quad_cm: 'rightThigh',
    left_calf_cm: 'leftCalf', left_calf: 'leftCalf', calf_left: 'leftCalf',
    right_calf_cm: 'rightCalf', right_calf: 'rightCalf', calf_right: 'rightCalf',
    // Export de medidas en pulgadas (Hevy usa sufijo _in cuando la unidad es imperial).
    neck_in: 'neck', neck_inches: 'neck', shoulder_in: 'shoulder', shoulders_in: 'shoulder', chest_in: 'chest',
    left_bicep_in: 'leftBicep', left_biceps_in: 'leftBicep', right_bicep_in: 'rightBicep', right_biceps_in: 'rightBicep',
    left_forearm_in: 'leftForearm', right_forearm_in: 'rightForearm',
    abdomen_in: 'abdomen', waist_in: 'waist', hips_in: 'hips', hip_in: 'hips',
    left_thigh_in: 'leftThigh', right_thigh_in: 'rightThigh', left_calf_in: 'leftCalf', right_calf_in: 'rightCalf',
    date: 'date', fecha: 'date'
  };

  function normalizeDateLoose(v) {
    const s = String(v || '').trim();
    let m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/.exec(s);
    if (m) return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
    m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/.exec(s);
    if (m) return m[3] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[1]).slice(-2);
    const t = parseHevyDate(s);
    if (t != null) { const d = new Date(t); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    return null;
  }

  function importMeasurementsCsv(text, opts) {
    opts = opts || {};
    const app = bridge();
    const data = app.getData();
    if (!Array.isArray(data.bodyweight)) data.bodyweight = [];
    let removed = 0;
    if (opts.replace) {
      const before = data.bodyweight.length;
      data.bodyweight = data.bodyweight.filter(b => !(b.hevy || b.source === 'hevy' || b.source === 'csv'));
      removed = before - data.bodyweight.length;
    }
    const parsed = parseCsv(text);
    if (!parsed.records.length) throw apiError('csv', 'El CSV de medidas no tiene filas.');
    let n = 0;
    parsed.records.forEach(rec => {
      const cols = {};
      Object.keys(rec).forEach(h => { const target = MEASURE_COL_ALIASES[h]; if (target) cols[target] = { raw: rec[h], key: h }; });
      if (!cols.date) return;
      const date = normalizeDateLoose(cols.date.raw);
      if (!date) return;
      let entry = data.bodyweight.find(b => b.date === date);
      if (!entry) { entry = { id: uidSafe('bw'), date: date, weight: 0, source: 'csv' }; data.bodyweight.push(entry); }
      let touched = false;
      Object.keys(cols).forEach(prop => {
        if (prop === 'date') return;
        const v = numOrNull(String(cols[prop].raw).replace(',', '.'));
        if (v == null) return;
        const hk = cols[prop].key;
        if (prop === 'weight') {
          const kg = /lb/.test(hk) ? v * KG_PER_LB : v;
          if (kg > 0) { entry.weight = round4(kg); touched = true; }
        } else if (prop === 'leanMass' && /lb/.test(hk)) {
          entry.leanMass = round4(v * KG_PER_LB); touched = true;
        } else {
          entry[prop] = round4(v); touched = true;
        }
      });
      if (touched) n++;
    });
    data.bodyweight = data.bodyweight.filter(b => b.weight > 0 || MEASURE_FIELDS.some(p => b[p[1]] != null));
    data.bodyweight.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
    app.commit();
    return { rows: n, removed: removed };
  }
  function uidSafe(prefix) { return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  // Marcador para hevy.com: lee la sesión abierta en el navegador, descarga todos los entrenos
  // con la API web interna de Hevy y los deja en un panel para copiarlos; Forge los pega y reemplaza.
  const BOOKMARKLET_CODE = String.raw`(async()=>{const B='https://api.hevyapp.com/',H={'Content-Type':'application/json','x-api-key':'shelobs_hevy_web','Hevy-Platform':'web'};const clean=()=>{const o=document.getElementById('forge-hevy-export');if(o)o.remove()};const panel=()=>{clean();const box=document.createElement('div');box.id='forge-hevy-export';box.style.cssText='position:fixed;inset:0;z-index:2147483647;background:rgba(9,11,8,.96);color:rgb(242,242,245);font:15px/1.45 -apple-system,sans-serif;padding:18px;display:flex;flex-direction:column;gap:10px;overflow:auto';box.innerHTML='<strong style="font-size:18px">Forge - Hevy</strong>';document.body.appendChild(box);return box};const btn=(txt,primary)=>{const b=document.createElement('button');b.type='button';b.textContent=txt;b.style.cssText=primary?'flex:1;padding:14px;border:0;border-radius:12px;background:rgb(201,247,58);color:rgb(12,16,5);font-weight:800;font-size:16px':'padding:14px 18px;border:1px solid rgb(68,68,68);border-radius:12px;background:rgb(27,31,24);color:rgb(221,221,221);font-weight:700;font-size:16px';return b};const fail=(msg,detail,reload)=>{const box=panel();const p=document.createElement('div');p.style.cssText='font-size:14px;line-height:1.45';p.textContent=msg;box.appendChild(p);if(detail){const pre=document.createElement('pre');pre.style.cssText='white-space:pre-wrap;word-break:break-word;background:rgb(21,26,18);color:rgb(221,232,200);border:1px solid rgb(58,74,34);border-radius:10px;padding:10px;font:12px/1.4 ui-monospace,monospace;margin:0';pre.textContent=detail;box.appendChild(pre)}const row=document.createElement('div');row.style.cssText='display:flex;gap:10px';if(reload!==false){const r=btn('Recargar',true);r.onclick=()=>location.reload();row.appendChild(r)}const c=btn('Cerrar',false);c.onclick=()=>box.remove();row.appendChild(c);box.appendChild(row)};const host=location.hostname||'';if(host.indexOf('hevy.com')===-1){fail('Estas en '+(host||'una pestana sin web')+', no en hevy.com. Abre hevy.com en Safari, comprueba que ves tu cuenta y toca el marcador ahi mismo.','',false);return}const cs={};document.cookie.split(';').forEach(s=>{const i=s.indexOf('=');if(i>0){const k=s.slice(0,i).trim();let v=s.slice(i+1).trim();try{v=decodeURIComponent(v)}catch(e){}cs[k]=v}});let t=null;try{let v=cs['auth2.0-token'];if(v){for(let i=0;i<3;i++){try{const j=JSON.parse(v);if(typeof j==='string'){v=j;continue}if(j&&typeof j==='object'&&j.access_token)t=j;break}catch(e){break}}}}catch(e){}if(!t||!t.access_token){const at=cs['access-token']||cs['auth-token'];if(at&&at.length>10)t={access_token:at,refresh_token:null,expires_at:null}}if(!t||!t.access_token){let ls='';try{ls=Object.keys(localStorage).join(', ')||'vacio'}catch(e){ls='no accesible'}fail('No encontre tu sesion de Hevy en esta pestana. Comprueba que en Safari ves hevy.com con tu cuenta iniciada y que no estas en pestana privada. Si acabas de entrar, recarga hevy.com y toca otra vez el marcador.','web: '+host+'\ncookies: '+(Object.keys(cs).join(', ')||'ninguna')+'\nauth2.0-token: '+(cs['auth2.0-token']?'presente':'ausente')+'\naccess-token: '+(cs['access-token']?'presente':'ausente')+'\nlocalStorage: '+ls);return}const expMs=()=>{const e=t.expires_at;if(e==null||e==='')return null;if(typeof e==='number')return e<1e12?e*1000:e;const n=Date.parse(e);return isNaN(n)?null:n};const sav=()=>{try{document.cookie='auth2.0-token='+encodeURIComponent(JSON.stringify({access_token:t.access_token,refresh_token:t.refresh_token,expires_at:t.expires_at}))+'; path=/; max-age=315360000; SameSite=Lax'}catch(e){}};const ref=async()=>{if(!t.refresh_token)throw new Error('sin refresh_token');const r=await fetch(B+'auth/refresh_token',{method:'POST',headers:Object.assign({},H,{Authorization:'Bearer '+t.access_token,'x-client-time':String(Date.now()/1000)}),body:JSON.stringify({refresh_token:t.refresh_token})});if(!r.ok)throw new Error('sesion caducada ('+r.status+')');const j=await r.json();if(!j||!j.access_token)throw new Error('respuesta de renovacion invalida');t={access_token:j.access_token,refresh_token:j.refresh_token||t.refresh_token,expires_at:j.expires_at||null};sav()};const api=async(p)=>{for(let k=0;k<2;k++){const r=await fetch(B+p,{method:'GET',headers:Object.assign({},H,{Authorization:'Bearer '+t.access_token,'x-client-time':String(Date.now()/1000)})});if(r.status===401&&k===0&&t.refresh_token){await ref();continue}if(!r.ok)throw new Error(p+' respondio '+r.status);return r.json()}};const em=expMs();if(t.refresh_token&&em!==null&&em<Date.now()+60000){try{await ref()}catch(e){fail('Tu sesion de hevy.com caduco. Recarga hevy.com, inicia sesion con tu cuenta y toca otra vez el marcador.',String(e&&e.message?e.message:e));return}}try{const j0=await api('workout_count'),total=j0.workout_count||0;if(!total){fail('Hevy aun no tiene entrenamientos.',null,false);return}let all=[],from=0,g=0;while(all.length<total&&g++<400){const b=await api('workouts_batch/'+from);if(!Array.isArray(b)||!b.length)break;all=all.concat(b);const last=b[b.length-1];if(!last||last.index==null)break;from=last.index+1}const esc=v=>{v=v==null?'':String(v);return /[\",\r\n]/.test(v)?'\"'+v.replace(/\"/g,'\"\"')+'\"':v},iso=s=>{const n=Number(s);return isFinite(n)&&n>0?new Date(n*1000).toISOString():''};const cols=['title','start_time','end_time','description','exercise_title','superset_id','exercise_notes','set_index','set_type','weight_kg','reps','distance_km','duration_seconds','rpe'],rows=[cols.join(',')];for(const w of all){for(const ex of (w.exercises||[])){for(const st of (ex.sets||[])){rows.push([w.name,w.start_time?iso(w.start_time):'',w.end_time?iso(w.end_time):'',w.description,ex.title,ex.superset_id==null?'':ex.superset_id,ex.notes,st.index,st.indicator||st.type||'normal',typeof st.weight_kg==='number'?st.weight_kg:'',st.reps==null?'':st.reps,typeof st.distance_meters==='number'?st.distance_meters/1000:'',st.duration_seconds==null?'':st.duration_seconds,st.rpe==null?'':st.rpe].map(esc).join(','))}}}const csv=rows.join('\r\n')+'\r\n';const box=panel();box.innerHTML+='<span>'+all.length+' entrenamientos listos. Pulsa Copiar todo y luego abre Forge, Ajustes, Hevy, Pegar de Hevy.</span><textarea id="forge-hevy-csv" readonly style="flex:1;box-sizing:border-box;background:rgb(21,26,18);color:rgb(221,232,200);border:1px solid rgb(58,74,34);border-radius:10px;padding:10px;font:12px/1.35 ui-monospace,monospace"></textarea><div id="forge-hevy-row" style="display:flex;gap:10px"></div><span id="forge-hevy-msg" style="color:rgb(201,247,58);min-height:18px"></span>';const ta=document.getElementById('forge-hevy-csv');ta.value=csv;const row=document.getElementById('forge-hevy-row');const copy=btn('Copiar todo',true),close=btn('Cerrar',false);row.appendChild(copy);row.appendChild(close);close.onclick=()=>box.remove();const msg=document.getElementById('forge-hevy-msg');copy.onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(csv);ok=true}catch(e){}if(!ok){try{ta.focus();ta.select();ta.setSelectionRange(0,csv.length);ok=document.execCommand('copy')}catch(e){}}msg.textContent=ok?'Copiado. Ahora abre Forge y toca Pegar de Hevy.':'No se pudo copiar solo: manten pulsado el texto de arriba, Seleccionar todo, Copiar.'}}catch(e){const m=String(e&&e.message?e.message:e);if(/401/.test(m))fail('Tu sesion de hevy.com caduco. Recarga hevy.com, inicia sesion con tu cuenta y toca otra vez el marcador.',m);else fail('No se pudo exportar de Hevy. Recarga hevy.com, comprueba que sigues con tu cuenta iniciada y toca otra vez el marcador.',m)}})()`;
  function bookmarklet() { return 'javascript:' + BOOKMARKLET_CODE; }
  function detectCsvKind(text) {
    const parsed = parseCsv(text);
    const hs = parsed.headers || [];
    if (!hs.length) return null;
    if (hs.some(h => /exercise_title|start_time|set_type|exercise_notes/.test(h))) return 'workouts';
    if (hs.some(h => /^date$|fecha/.test(h)) && hs.some(h => /weight|fat|lean_mass|neck|chest|waist|hips|bicep|thigh|calf|shoulder|abdomen|forearm/.test(h))) return 'measurements';
    return null;
  }

  window.ForgeHevy = {
    sync: sync,
    autoSync: autoSync,
    kick: kick,
    liveTick: liveTick,
    syncEvents: syncEvents,
    startLive: startLive,
    testKey: testKey,
    isSyncing: () => syncing,
    importWorkoutsCsv: importWorkoutsCsv,
    importMeasurementsCsv: importMeasurementsCsv,
    parseCsv: parseCsv,
    detectCsvKind: detectCsvKind,
    bookmarklet: bookmarklet,
    parseHevyDate: parseHevyDate,
    mapHevyWorkout: mapHevyWorkout,
    MEASURE_FIELDS: MEASURE_FIELDS,
    _internals: { resolveTitle: resolveTitle, mapSetType: mapSetType, normalizeDateLoose: normalizeDateLoose, BOOKMARKLET_CODE: BOOKMARKLET_CODE }
  };
})();
