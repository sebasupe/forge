// language: JavaScript, file: js/app.js, target: browser (Forge PWA)
// Núcleo: constantes, utilidades, estado, datos y cálculos de entrenamiento.
'use strict';
(function () {
  const LS_KEY = 'forge_data_v1';
  const KG_PER_LB = 0.45359237;
  const ACCENT = '#C9F73A';
  const MUSCLES = window.FORGE_MUSCLES;
  const MUSCLE_MAP = {};
  MUSCLES.forEach(m => { MUSCLE_MAP[m.id] = m; });
  const EQUIPMENT = window.FORGE_EQUIPMENT;
  const CATALOG = window.FORGE_EXERCISES;

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  // ---------- Iconos SVG ----------
  const ICONS = {
    home: '<path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    dumbbell: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    chart: '<path d="M4 20h16M6 20v-6M11 20V7M16 20v-9M21 20V4" transform="translate(-1 0)"/>',
    gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    back: '<path d="M15 18l-6-6 6-6"/>',
    right: '<path d="M9 18l6-6-6-6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    check: '<path d="M20 6L9 17l-5-5"/>',
    x: '<path d="M18 6L6 18M6 6l12 12"/>',
    trash: '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>',
    edit: '<path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/>',
    play: '<path d="M7 5l12 7-12 7z" fill="currentColor" stroke="none"/>',
    more: '<circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
    scale: '<path d="M6.5 7a5.5 5.5 0 0 1 11 0M4 21h16l-2-9H6l-2 9zM12 12v3"/>',
    download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    upload: '<path d="M12 21V9M7 14l5-5 5 5M4 21h16"/>',
    share: '<path d="M12 16V3M8 7l4-4 4 4M6 12H5a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-2-2h-1"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    timer: '<circle cx="12" cy="13" r="8"/><path d="M12 13V9M9 2h6"/>',
    repeat: '<path d="M17 2l4 4-4 4M3 11V9a4 4 0 0 1 4-4h14M7 22l-4-4 4-4M21 13v2a4 4 0 0 1-4 4H3"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    note: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    timerPlus: '<circle cx="12" cy="13" r="8"/><path d="M12 9v8M8 13h8M9 2h6"/>',
    chartUp: '<path d="M3 17l6-6 4 4 7-8M14 7h6v6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'
  };
  function icon(name, size) {
    const s = size || 22;
    return '<svg class="ic" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
  }

  // ---------- Utilidades ----------
  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function clamp(n, min, max) { return Math.min(max, Math.max(min, n)); }
  function round(n, dec) { const f = Math.pow(10, dec == null ? 2 : dec); return Math.round(n * f) / f; }
  function parseNum(str) {
    if (str == null) return null;
    let s = String(str).trim().replace(/\s/g, '');
    if (!s) return null;
    if (s.indexOf(',') !== -1 && s.indexOf('.') !== -1) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(',', '.');
    const n = parseFloat(s);
    return isFinite(n) ? n : null;
  }
  function rawNum(n, dec) {
    if (n == null || !isFinite(n)) return '';
    return String(round(n, dec == null ? 2 : dec));
  }
  function fmtNum(n, dec) {
    const d = dec == null ? 1 : dec;
    if (n == null || !isFinite(n)) return '0';
    return Number(n).toLocaleString('es-CO', { maximumFractionDigits: d });
  }
  function fmtInt(n) { return Number(n || 0).toLocaleString('es-CO', { maximumFractionDigits: 0 }); }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

  // ---------- Unidades ----------
  function unit() { return data.settings.unit === 'lb' ? 'lb' : 'kg'; }
  function toDisp(kg) { return unit() === 'lb' ? (kg || 0) / KG_PER_LB : (kg || 0); }
  function fromDisp(v) { return unit() === 'lb' ? v * KG_PER_LB : v; }
  function fmtWeight(kg, withUnit, dec) {
    const s = fmtNum(toDisp(kg), dec == null ? 1 : dec);
    return withUnit === false ? s : s + ' ' + unit();
  }
  function fmtVolume(kg, withUnit, dec) {
    const s = fmtNum(toDisp(kg), dec == null ? 0 : dec);
    return withUnit === false ? s : s + ' ' + unit();
  }
  function weightInput(kg) { return kg == null ? '' : String(round(toDisp(kg), 2)); }
  function weightFromInput(str) {
    const v = parseNum(str);
    return v == null ? null : fromDisp(v);
  }

  // ---------- Fechas y reloj ----------
  function pad2(n) { return String(n).padStart(2, '0'); }
  function dayKey(ts) { const d = new Date(ts); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function fmtDayShort(ts) { return new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short' }).format(new Date(ts)).replace('.', '').replace(' de ', ' '); }
  function fmtDayMonth(ts) { const d = new Date(ts); return d.getDate() + ' ' + new Intl.DateTimeFormat('es-CO', { month: 'short' }).format(d).replace('.', ''); }
  function fmtDateMed(ts) { return new Intl.DateTimeFormat('es-CO', { weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(ts)).replace(/\./g, '').replace(' de ', ' '); }
  function fmtDateLong(ts) { return new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(ts)).replace(' de ', ' '); }
  function fmtTime(ts) { const d = new Date(ts); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function relDay(ts) {
    const k = dayKey(ts), now = new Date();
    if (k === dayKey(now.getTime())) return 'Hoy';
    if (k === dayKey(now.getTime() - 86400000)) return 'Ayer';
    return fmtDateMed(ts);
  }
  function startOfWeek(d) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
    return x;
  }
  function fmtClock(ms) {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
    return h > 0 ? h + ':' + pad2(m) + ':' + pad2(s) : pad2(m) + ':' + pad2(s);
  }
  function fmtElapsed(ms) {
    const total = Math.max(0, Math.floor(ms / 1000));
    const h = Math.floor(total / 3600), m = Math.floor((total % 3600) / 60), s = total % 60;
    return h > 0 ? h + ':' + pad2(m) + ':' + pad2(s) : pad2(m) + ':' + pad2(s);
  }
  function fmtDuration(ms) {
    if (!(ms > 0)) return '0 min';
    const mins = Math.max(1, Math.round(ms / 60000));
    if (mins >= 60) return Math.floor(mins / 60) + 'h ' + pad2(mins % 60) + 'm';
    return mins + ' min';
  }
  function fmtDurationLong(ms) {
    const mins = Math.max(1, Math.round((ms || 0) / 60000));
    if (mins >= 60) { const h = Math.floor(mins / 60), m = mins % 60; return h + ' h' + (m ? ' ' + m + ' min' : ''); }
    return mins + ' min';
  }
  function greetingWord() { const h = new Date().getHours(); return h < 12 ? 'Buenos días' : h < 19 ? 'Buenas tardes' : 'Buenas noches'; }
  function isoToTs(iso) { const p = String(iso).split('-').map(Number); return new Date(p[0], (p[1] || 1) - 1, p[2] || 1, 12, 0, 0, 0).getTime(); }
  function todayIso() { return dayKey(Date.now()); }

  // ---------- Datos por defecto ----------
  function defaultRoutines() {
    const now = Date.now();
    const mk = (id, name, items) => ({ id: id, name: name, createdAt: now, exercises: items.map(it => ({ exerciseId: it[0], sets: it[1], reps: it[2] })) });
    return [
      mk('routine-push', 'Empuje (Push)', [['barbell-bench-press', 4, 8], ['incline-dumbbell-press', 3, 10], ['seated-dumbbell-shoulder-press', 3, 10], ['dumbbell-lateral-raise', 3, 15], ['triceps-pushdown', 3, 12]]),
      mk('routine-pull', 'Tirón (Pull)', [['deadlift', 3, 6], ['lat-pulldown', 4, 10], ['seated-cable-row', 3, 10], ['face-pull', 3, 15], ['barbell-curl', 3, 12]]),
      mk('routine-legs', 'Pierna', [['back-squat', 4, 8], ['romanian-deadlift', 3, 10], ['leg-press', 3, 12], ['leg-extension', 3, 12], ['standing-calf-raise', 4, 15]]),
      mk('routine-full', 'Cuerpo completo', [['goblet-squat', 3, 12], ['dumbbell-bench-press', 3, 10], ['single-arm-dumbbell-row', 3, 10], ['dumbbell-lateral-raise', 3, 15], ['russian-twist', 3, 20]])
    ];
  }
  function defaultData() {
    return {
      version: 1,
      settings: { name: '', unit: 'kg', restSeconds: 90, autoRest: true, sound: true },
      customExercises: [],
      routines: defaultRoutines(),
      workouts: [],
      activeWorkout: null,
      bodyweight: []
    };
  }
  function normalizeData(raw) {
    const base = defaultData();
    if (!raw || typeof raw !== 'object') return base;
    const out = base;
    if (raw.settings && typeof raw.settings === 'object') {
      const st = raw.settings;
      out.settings = {
        name: typeof st.name === 'string' ? st.name.slice(0, 40) : '',
        unit: st.unit === 'lb' ? 'lb' : 'kg',
        restSeconds: clamp(Math.round(Number(st.restSeconds) || 90), 5, 600),
        autoRest: st.autoRest !== false,
        sound: st.sound !== false
      };
    }
    out.customExercises = Array.isArray(raw.customExercises) ? raw.customExercises.filter(e => e && e.id && e.name && e.muscle).map(e => ({ id: String(e.id), name: String(e.name), muscle: MUSCLE_MAP[e.muscle] ? e.muscle : 'fullbody', equipment: EQUIPMENT.indexOf(e.equipment) !== -1 ? e.equipment : 'Otro', custom: true })) : [];
    out.routines = Array.isArray(raw.routines) ? raw.routines.filter(r => r && r.id && r.name).map(r => ({
      id: String(r.id), name: String(r.name), createdAt: Number(r.createdAt) || Date.now(),
      exercises: Array.isArray(r.exercises) ? r.exercises.filter(e => e && e.exerciseId).map(e => ({ exerciseId: String(e.exerciseId), sets: clamp(parseInt(e.sets, 10) || 3, 1, 20), reps: clamp(parseInt(e.reps, 10) || 10, 1, 100) })) : []
    })) : base.routines;
    out.workouts = Array.isArray(raw.workouts) ? raw.workouts.filter(w => w && w.id && w.startedAt).map(w => ({
      id: String(w.id), name: String(w.name || 'Entrenamiento'), routineId: w.routineId || null,
      startedAt: Number(w.startedAt) || Date.now(), finishedAt: Number(w.finishedAt) || Number(w.startedAt) + 3600000,
      exercises: Array.isArray(w.exercises) ? w.exercises.filter(e => e && e.exerciseId).map(e => ({
        exerciseId: String(e.exerciseId), notes: String(e.notes || ''),
        sets: Array.isArray(e.sets) ? e.sets.filter(s => s && typeof s === 'object').map(s => ({
          weight: Number(s.weight) || 0, reps: Number(s.reps) || 0, done: true,
          type: ['normal', 'warmup', 'failure', 'drop'].indexOf(s.type) !== -1 ? s.type : 'normal'
        })) : []
      })) : []
    })) : [];
    out.bodyweight = Array.isArray(raw.bodyweight) ? raw.bodyweight.filter(b => b && b.date).map(b => ({ id: String(b.id || uid('bw')), date: String(b.date), weight: Number(b.weight) || 0 })).filter(b => b.weight > 0) : [];
    const aw = raw.activeWorkout;
    if (aw && typeof aw === 'object' && aw.id && aw.startedAt && Array.isArray(aw.exercises)) {
      out.activeWorkout = {
        id: String(aw.id), name: String(aw.name || 'Entrenamiento'), routineId: aw.routineId || null,
        startedAt: Number(aw.startedAt) || Date.now(),
        exercises: aw.exercises.filter(e => e && e.eid && e.exerciseId).map(e => ({
          eid: String(e.eid), exerciseId: String(e.exerciseId), notes: String(e.notes || ''),
          sets: Array.isArray(e.sets) ? e.sets.map(s => ({
            weight: s && s.weight != null && isFinite(Number(s.weight)) ? Number(s.weight) : null,
            reps: s && s.reps != null && isFinite(Number(s.reps)) ? Number(s.reps) : null,
            done: !!(s && s.done),
            type: s && ['normal', 'warmup', 'failure', 'drop'].indexOf(s.type) !== -1 ? s.type : 'normal'
          })) : []
        }))
      };
    }
    return out;
  }
  function loadData() {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) return normalizeData(JSON.parse(raw));
    } catch (e) { console.warn('No se pudo leer el almacenamiento', e); }
    return defaultData();
  }
  let data = loadData();

  let exerciseMap = new Map();
  function rebuildIndex() {
    exerciseMap = new Map();
    CATALOG.forEach(e => exerciseMap.set(e.id, e));
    (data.customExercises || []).forEach(e => exerciseMap.set(e.id, e));
  }
  rebuildIndex();
  function allExercises() { return Array.from(exerciseMap.values()); }
  function getExercise(id) { return exerciseMap.get(id) || { id: id, name: 'Ejercicio', muscle: 'fullbody', equipment: 'Otro' }; }
  function getMuscle(id) { return MUSCLE_MAP[id] || { id: 'fullbody', name: 'Otro', color: '#8E8EA3' }; }
  function exMuscle(ex) { return getMuscle(getExercise(ex.exerciseId || ex).muscle); }

  let saveTimer = null;
  function saveData(immediate) {
    const write = () => {
      try { localStorage.setItem(LS_KEY, JSON.stringify(data)); }
      catch (e) { console.warn('No se pudo guardar', e); }
    };
    if (immediate) { if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; } write(); return; }
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { saveTimer = null; write(); }, 150);
  }
  window.addEventListener('pagehide', () => saveData(true));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') saveData(true); });

  // ---------- Estado de interfaz ----------
  const now0 = new Date();
  const state = {
    tab: 'home',
    screen: null,
    activeOpen: false,
    modal: null,
    picker: null,
    rest: { endAt: 0, duration: 0, notified: true },
    historyMonth: new Date(now0.getFullYear(), now0.getMonth(), 1).getTime(),
    historyDateFilter: null,
    statsWeeklyMetric: 'volume',
    statsExerciseId: null,
    statsExerciseMetric: 'e1rm',
    exChartMetric: 'e1rm',
    audioCtx: null,
    inputDraft: {}
  };
  let lastRouteKey = '';

  // ---------- Cálculos ----------
  function e1rm(weight, reps) {
    if (!(weight > 0) || !(reps > 0)) return 0;
    return reps === 1 ? weight : weight * (1 + reps / 30);
  }
  function doneSets(ex) { return (ex.sets || []).filter(s => s.done); }
  function workingSets(ex) { return doneSets(ex).filter(s => s.type !== 'warmup'); }
  function setVolumeKg(s) { return s.type === 'warmup' ? 0 : (Number(s.weight) || 0) * (Number(s.reps) || 0); }
  function workoutVolumeKg(w) {
    let total = 0;
    (w.exercises || []).forEach(ex => doneSets(ex).forEach(s => { total += setVolumeKg(s); }));
    return total;
  }
  function workoutSetsCount(w) {
    let n = 0;
    (w.exercises || []).forEach(ex => workingSets(ex).forEach(() => { n++; }));
    return n;
  }
  function workoutExercisesCount(w) {
    return (w.exercises || []).filter(ex => doneSets(ex).length > 0).length;
  }
  function workoutDuration(w) {
    if (w.finishedAt && w.finishedAt > w.startedAt) return w.finishedAt - w.startedAt;
    return Date.now() - w.startedAt;
  }
  function lastPerformance(exerciseId) {
    let best = null;
    for (const w of data.workouts) {
      for (const ex of (w.exercises || [])) {
        if (ex.exerciseId !== exerciseId) continue;
        const sets = workingSets(ex);
        if (!sets.length) continue;
        if (!best || w.startedAt > best.workout.startedAt) best = { workout: w, exercise: ex, sets: sets };
      }
    }
    return best;
  }

  function exerciseHistory(exerciseId) {
    const sessions = [];
    const records = {
      maxWeight: { value: 0, reps: 0, date: '', ts: 0, has: false },
      best1rm: { value: 0, weight: 0, reps: 0, date: '', ts: 0, has: false },
      bestVolume: { value: 0, date: '', ts: 0, has: false },
      maxReps: { value: 0, weight: 0, date: '', ts: 0, has: false }
    };

    const sorted = data.workouts.slice().sort((a, b) => a.startedAt - b.startedAt);
    for (const w of sorted) {
      let sMaxW = 0, sBest1rm = 0, sVol = 0, sMaxReps = 0, count = 0;
      const allSets = [];
      for (const ex of (w.exercises || [])) {
        if (ex.exerciseId !== exerciseId) continue;
        const sets = workingSets(ex);
        sets.forEach(s => {
          count++;
          allSets.push(s);
          sVol += setVolumeKg(s);
          if (s.weight > sMaxW) sMaxW = s.weight;
          const e = e1rm(s.weight, s.reps);
          if (e > sBest1rm) sBest1rm = e;
          if (s.reps > sMaxReps) sMaxReps = s.reps;
        });
      }
      if (!count) continue;
      const ts = w.startedAt, date = dayKey(ts);
      sessions.push({ ts: ts, workoutId: w.id, workoutName: w.name, sets: allSets, maxWeight: sMaxW, best1rm: sBest1rm, volume: sVol, maxReps: sMaxReps });
      const topSet = allSets.reduce((a, b) => (!a || b.weight > a.weight || (b.weight === a.weight && b.reps > a.reps)) ? b : a, null);
      if (topSet && topSet.weight > 0 && (!records.maxWeight.has || topSet.weight > records.maxWeight.value || (topSet.weight === records.maxWeight.value && topSet.reps > records.maxWeight.reps))) {
        records.maxWeight = { value: topSet.weight, reps: topSet.reps, date: date, ts: ts, has: true };
      }
      if (sBest1rm > 0 && (!records.best1rm.has || sBest1rm > records.best1rm.value)) {
        let bestSet = allSets[0];
        allSets.forEach(s => { if (e1rm(s.weight, s.reps) > e1rm(bestSet.weight, bestSet.reps)) bestSet = s; });
        records.best1rm = { value: sBest1rm, weight: bestSet.weight, reps: bestSet.reps, date: date, ts: ts, has: true };
      }
      if (sVol > 0 && (!records.bestVolume.has || sVol > records.bestVolume.value)) {
        records.bestVolume = { value: sVol, date: date, ts: ts, has: true };
      }
      const heaviest = allSets.reduce((a, b) => (!a || b.reps > a.reps || (b.reps === a.reps && b.weight > a.weight)) ? b : a, null);
      if (heaviest && (!records.maxReps.has || heaviest.reps > records.maxReps.value || (heaviest.reps === records.maxReps.value && heaviest.weight > records.maxReps.weight))) {
        records.maxReps = { value: heaviest.reps, weight: heaviest.weight, date: date, ts: ts, has: true };
      }
    }
    return { sessions: sessions, records: records };
  }

  function computePRsForWorkout(workout, priorWorkouts) {
    const priorMap = {};
    const prior = priorWorkouts || [];
    prior.forEach(w => {
      const sessionVol = {};
      (w.exercises || []).forEach(ex => {
        workingSets(ex).forEach(s => {
          let r = priorMap[ex.exerciseId];
          if (!r) r = priorMap[ex.exerciseId] = { maxWeight: 0, best1rm: 0, volume: 0, maxReps: 0, hasWeight: false };
          sessionVol[ex.exerciseId] = (sessionVol[ex.exerciseId] || 0) + setVolumeKg(s);
          if (s.weight > r.maxWeight) r.maxWeight = s.weight;
          const e = e1rm(s.weight, s.reps);
          if (e > r.best1rm) r.best1rm = e;
          if (s.reps > r.maxReps) r.maxReps = s.reps;
          if (s.weight > 0) r.hasWeight = true;
        });
      });
      // El PR de volumen compara contra la mejor sesión previa, no contra la suma histórica.
      Object.keys(sessionVol).forEach(id => { priorMap[id].volume = Math.max(priorMap[id].volume, sessionVol[id]); });
    });
    const prs = [];
    (workout.exercises || []).forEach(ex => {
      const sets = workingSets(ex);
      if (!sets.length) return;
      const p = priorMap[ex.exerciseId];
      if (!p) return;
      let maxWeight = 0, best1rm = 0, volume = 0, maxReps = 0, anyWeight = false;
      sets.forEach(s => {
        volume += setVolumeKg(s);
        if (s.weight > maxWeight) maxWeight = s.weight;
        if (s.weight > 0) anyWeight = true;
        const e = e1rm(s.weight, s.reps);
        if (e > best1rm) best1rm = e;
        if (s.reps > maxReps) maxReps = s.reps;
      });
      const eps = 0.0001;
      if (maxWeight > p.maxWeight + eps && maxWeight > 0) prs.push({ exerciseId: ex.exerciseId, type: 'weight', value: maxWeight, prev: p.maxWeight });
      if (best1rm > p.best1rm + eps) prs.push({ exerciseId: ex.exerciseId, type: 'e1rm', value: best1rm, prev: p.best1rm });
      if (volume > p.volume + eps && volume > 0) prs.push({ exerciseId: ex.exerciseId, type: 'volume', value: volume, prev: p.volume });
      if (!anyWeight && !p.hasWeight) {
        if (maxReps > p.maxReps) prs.push({ exerciseId: ex.exerciseId, type: 'reps', value: maxReps, prev: p.maxReps });
      }
    });
    return prs;
  }

  function weeklyStreak() {
    const weeks = new Set();
    data.workouts.forEach(w => weeks.add(startOfWeek(new Date(w.startedAt)).getTime()));
    if (!weeks.size) return 0;
    const thisWeek = startOfWeek(new Date()).getTime();
    let cursor = weeks.has(thisWeek) ? thisWeek : thisWeek - 7 * 86400000;
    if (!weeks.has(cursor)) return 0;
    let count = 0;
    while (weeks.has(cursor)) { count++; cursor -= 7 * 86400000; }
    return count;
  }

  function muscleSetsSince(sinceTs) {
    const map = {};
    data.workouts.forEach(w => {
      if (w.startedAt < sinceTs) return;
      (w.exercises || []).forEach(ex => {
        const m = getExercise(ex.exerciseId).muscle;
        workingSets(ex).forEach(() => { map[m] = (map[m] || 0) + 1; });
      });
    });
    return Object.keys(map).map(id => ({ id: id, name: getMuscle(id).name, color: getMuscle(id).color, count: map[id] })).sort((a, b) => b.count - a.count);
  }

  function weeklyBuckets(n, metric) {
    const thisWeek = startOfWeek(new Date());
    const out = [];
    for (let i = n - 1; i >= 0; i--) {
      const start = new Date(thisWeek.getTime() - i * 7 * 86400000);
      const startTs = start.getTime();
      const endTs = startTs + 7 * 86400000;
      const ws = data.workouts.filter(w => w.startedAt >= startTs && w.startedAt < endTs);
      const volKg = ws.reduce((a, w) => a + workoutVolumeKg(w), 0);
      out.push({
        label: start.getDate() + '/' + (start.getMonth() + 1),
        count: ws.length,
        value: metric === 'volume' ? toDisp(volKg) : ws.length
      });
    }
    return out;
  }
  // ---------- Render principal y pantallas base ----------
  function hexToRgba(hex, a) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || '');
    if (!m) return 'rgba(201,247,58,' + a + ')';
    return 'rgba(' + parseInt(m[1], 16) + ',' + parseInt(m[2], 16) + ',' + parseInt(m[3], 16) + ',' + a + ')';
  }
  function norm(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function matchesQuery(name, query) {
    const tokens = norm(query).split(/\s+/).filter(Boolean);
    if (!tokens.length) return true;
    const n = norm(name);
    return tokens.every(t => n.indexOf(t) !== -1);
  }
  function monthShort(d) { return new Intl.DateTimeFormat('es-CO', { month: 'short' }).format(d).replace('.', ''); }
  function brandMark(size) {
    return '<span class="brand-mark" style="width:' + size + 'px;height:' + size + 'px">' + icon('dumbbell', Math.round(size * 0.56)) + '</span>';
  }
  function segmented(items, current, actionName, dataKey) {
    return '<div class="segmented" role="tablist">' + items.map(it =>
      '<button class="seg-btn ' + (it.value === current ? 'active' : '') + '" data-action="' + actionName + '" data-' + dataKey + '="' + it.value + '">' + esc(it.label) + '</button>'
    ).join('') + '</div>';
  }
  function muscleChips(selected, actionName) {
    let html = '<button class="chip ' + (selected === 'all' ? 'active' : '') + '" data-action="' + actionName + '" data-muscle="all">Todos</button>';
    MUSCLES.forEach(m => {
      html += '<button class="chip ' + (selected === m.id ? 'active' : '') + '" data-action="' + actionName + '" data-muscle="' + m.id + '">' + esc(m.name) + '</button>';
    });
    return html;
  }
  function emptyState(ic, title, text, actionHtml) {
    return '<div class="empty card"><div class="empty-ic">' + icon(ic, 26) + '</div><h3>' + esc(title) + '</h3><p>' + esc(text) + '</p>' + (actionHtml || '') + '</div>';
  }

  function renderModalRoot() {
    const root = $('#modal-root');
    if (!root) return;
    const m = state.modal;
    if (!m) { root.innerHTML = ''; return; }
    const inner = modalContent(m);
    if (!inner) { root.innerHTML = ''; return; }
    root.innerHTML = '<div class="modal-backdrop" data-backdrop="1"><div class="sheet ' + (inner.cls || '') + '" role="dialog" aria-modal="true">' + inner.html + '</div></div>';
    document.documentElement.classList.toggle('modal-open', true);
  }

  function render() {
    const app = $('#app');
    if (!app) return;
    if (state.activeOpen && !data.activeWorkout) state.activeOpen = false;
    const routeKey = (state.activeOpen && data.activeWorkout) ? 'active' : state.screen ? 'screen:' + state.screen.name : 'tab:' + state.tab;
    renderModalRoot();
    document.documentElement.classList.toggle('modal-open', !!state.modal);
    if (state.modal && state.modal.type === 'input') {
      setTimeout(() => {
        const inp = document.getElementById('modal-input');
        if (inp) {
          inp.focus();
          try { inp.setSelectionRange(inp.value.length, inp.value.length); } catch (e) { /* textarea/input */ }
        }
      }, 50);
    }
    let html;
    if (state.activeOpen && data.activeWorkout) html = renderActive();
    else if (state.screen) {
      if (state.screen.name === 'exercises') html = renderLibrary();
      else if (state.screen.name === 'routine-edit') html = renderRoutineEditor();
      else if (state.screen.name === 'settings') html = renderSettings();
      else html = renderTab() + renderNav();
    } else {
      html = renderTab() + renderNav();
    }
    app.innerHTML = html;
    if (routeKey !== lastRouteKey) { lastRouteKey = routeKey; window.scrollTo(0, 0); }
    requestAnimationFrame(() => { drawCharts(); });
  }

  function renderTab() {
    if (state.tab === 'routines') return renderRoutines();
    if (state.tab === 'history') return renderHistory();
    if (state.tab === 'stats') return renderStats();
    return renderHome();
  }

  function renderNav() {
    const tabs = [
      { id: 'home', label: 'Inicio', ic: 'home' },
      { id: 'routines', label: 'Rutinas', ic: 'dumbbell' },
      null,
      { id: 'history', label: 'Historial', ic: 'calendar' },
      { id: 'stats', label: 'Progreso', ic: 'chartUp' }
    ];
    return '<nav class="bottom-nav" aria-label="Navegación">' + tabs.map(t => {
      if (!t) return '<div class="nav-slot nav-center"><button class="nav-fab" data-action="start-empty-workout" aria-label="Iniciar entrenamiento vacío">' + icon('plus', 26) + '</button></div>';
      return '<button class="nav-item ' + (state.tab === t.id ? 'active' : '') + '" data-action="goto-tab" data-tab="' + t.id + '">' + icon(t.ic, 22) + '<span>' + t.label + '</span></button>';
    }).join('') + '</nav>';
  }

  function latestBodyweight() {
    if (!data.bodyweight.length) return null;
    const sorted = data.bodyweight.slice().sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
    return { latest: sorted[sorted.length - 1], first: sorted[0] };
  }

  // ---------- Inicio ----------
  function renderHome() {
    const now = Date.now();
    const weekStart = startOfWeek(new Date()).getTime();
    const weekWs = data.workouts.filter(w => w.startedAt >= weekStart);
    const weekVol = weekWs.reduce((a, w) => a + workoutVolumeKg(w), 0);
    const weekDur = weekWs.reduce((a, w) => a + workoutDuration(w), 0);
    const streak = weeklyStreak();
    const name = data.settings.name.trim();
    const greeting = greetingWord() + (name ? ', ' + esc(name.split(/\s+/)[0]) : '');
    const active = data.activeWorkout;
    const recent = data.workouts.slice().sort((a, b) => b.startedAt - a.startedAt).slice(0, 3);
    const muscles = muscleSetsSince(now - 30 * 86400000);
    const muscleTotal = muscles.reduce((a, m) => a + m.count, 0);
    const bw = latestBodyweight();
    const routinesToShow = data.routines.slice(0, 3);

    const muscleHtml = muscles.length
      ? '<div class="hbars">' + muscles.slice(0, 6).map(m =>
          '<div class="hbar-row"><span class="hbar-label"><i style="background:' + m.color + '"></i>' + esc(m.name) + '</span>' +
          '<span class="hbar-track"><i style="width:' + Math.max(6, Math.round((m.count / muscles[0].count) * 100)) + '%;background:' + m.color + '"></i></span>' +
          '<span class="hbar-val">' + m.count + '</span></div>'
        ).join('') + '</div>'
      : '<p class="muted small-text">Completa entrenamientos para ver tu reparto muscular de los últimos 30 días.</p>';

    return '<div class="view tab-view">' +
      '<header class="top-bar home-header">' +
        '<div class="brand">' + brandMark(36) + '<div><div class="brand-name">FORGE</div><div class="greeting">' + greeting + '</div></div></div>' +
        '<div class="top-actions"><button class="icon-btn" data-action="open-settings" aria-label="Ajustes">' + icon('gear', 21) + '</button></div>' +
      '</header>' +
      '<main class="content">' +
        (active ? '<button class="resume-banner" data-action="resume-workout"><span class="pulse-dot"></span><span class="rb-text"><strong>Entrenamiento en curso</strong><small>' + esc(active.name) + ' · ' + active.exercises.length + ' ejercicios</small></span>' + icon('right', 20) + '</button>' : '') +
        '<section class="hero card">' +
          '<div class="hero-top">' +
            '<div class="hero-stats">' +
              '<div class="eyebrow">Esta semana</div>' +
              '<div class="hs-row">' +
                '<div class="hs-item"><strong>' + weekWs.length + '</strong><span>Entrenos</span></div>' +
                '<div class="hs-item"><strong>' + fmtVolume(weekVol, false, 0) + '</strong><span>' + unit() + ' volumen</span></div>' +
                '<div class="hs-item"><strong>' + fmtDuration(weekDur || 0) + '</strong><span>Tiempo</span></div>' +
              '</div>' +
            '</div>' +
            (streak > 0 ? '<div class="streak-badge" title="Semanas seguidas entrenando">' + icon('flame', 16) + '<strong>' + streak + '</strong><span>sem</span></div>' : '') +
          '</div>' +
          '<button class="btn btn-primary btn-block btn-lg" data-action="start-empty-workout">' + icon('plus', 20) + ' Entrenamiento vacío</button>' +
        '</section>' +
        '<div class="quick-tiles">' +
          '<button class="quick-tile card" data-action="goto-exercises"><span class="qt-ic">' + icon('book', 20) + '</span><span><strong>Ejercicios</strong><small>' + allExercises().length + ' en la biblioteca</small></span></button>' +
          '<button class="quick-tile card" data-action="open-bodyweight"><span class="qt-ic">' + icon('scale', 20) + '</span><span><strong>' + (bw ? fmtWeight(bw.latest.weight, true, 1) : 'Peso corporal') + '</strong><small>' + (bw ? 'Registrar peso' : 'Añadir registro') + '</small></span></button>' +
        '</div>' +
        '<section class="section">' +
          '<div class="section-head"><h2>Tus rutinas</h2>' + (data.routines.length > 3 ? '<button class="link-btn" data-action="goto-tab" data-tab="routines">Ver todas</button>' : '') + '</div>' +
          (routinesToShow.length
            ? routinesToShow.map(renderRoutineCard).join('')
            : emptyState('dumbbell', 'Sin rutinas aún', 'Crea una rutina con tus ejercicios, series y repeticiones objetivo.', '<button class="btn btn-primary btn-sm" data-action="new-routine">' + icon('plus', 16) + ' Crear rutina</button>')) +
        '</section>' +
        '<section class="section">' +
          '<div class="section-head"><h2>Reparto muscular</h2><span class="muted tiny">Últimos 30 días' + (muscleTotal ? ' · ' + muscleTotal + ' series' : '') + '</span></div>' +
          '<div class="card pad">' + muscleHtml + '</div>' +
        '</section>' +
        '<section class="section">' +
          '<div class="section-head"><h2>Entrenamientos recientes</h2>' + (data.workouts.length > 3 ? '<button class="link-btn" data-action="goto-tab" data-tab="history">Ver todos</button>' : '') + '</div>' +
          (recent.length ? recent.map(w => workoutItem(w)).join('') : '<p class="muted small-text">Tus entrenamientos terminados aparecerán aquí.</p>') +
        '</section>' +
      '</main>' +
    '</div>';
  }

  // ---------- Tarjetas reutilizables ----------
  function routineMeta(r) {
    let totalSets = 0;
    const seen = {};
    let color = '#C9F73A';
    r.exercises.forEach((re, i) => {
      totalSets += Number(re.sets) || 0;
      const ex = getExercise(re.exerciseId);
      const m = getMuscle(ex.muscle);
      if (i === 0) color = m.color;
      seen[m.id] = m;
    });
    return { totalSets: totalSets, muscles: Object.keys(seen).map(k => seen[k]), color: color };
  }
  function renderRoutineCard(r) {
    const meta = routineMeta(r);
    const chips = meta.muscles.slice(0, 3).map(m => '<span class="tag" style="color:' + m.color + ';background:' + hexToRgba(m.color, 0.12) + '">' + esc(m.name) + '</span>').join('') +
      (meta.muscles.length > 3 ? '<span class="tag muted">+' + (meta.muscles.length - 3) + '</span>' : '');
    return '<div class="routine-card card" data-action="open-routine" data-id="' + esc(r.id) + '" role="button" tabindex="0">' +
      '<div class="routine-ic" style="background:' + hexToRgba(meta.color, 0.16) + ';color:' + meta.color + '">' + icon('dumbbell', 22) + '</div>' +
      '<div class="routine-info"><strong>' + esc(r.name) + '</strong><small>' + r.exercises.length + ' ejercicios · ' + meta.totalSets + ' series</small>' +
        (chips ? '<div class="chips">' + chips + '</div>' : '') + '</div>' +
      '<button class="play-btn" data-action="start-routine" data-id="' + esc(r.id) + '" aria-label="Empezar ' + esc(r.name) + '">' + icon('play', 20) + '</button>' +
    '</div>';
  }
  function workoutItem(w) {
    const d = new Date(w.startedAt);
    return '<button class="workout-item card" data-action="open-workout" data-id="' + esc(w.id) + '">' +
      '<span class="date-badge"><strong>' + d.getDate() + '</strong><small>' + monthShort(d) + '</small></span>' +
      '<span class="wi-main"><strong>' + esc(w.name) + '</strong><small>' + workoutExercisesCount(w) + ' ejercicios · ' + workoutSetsCount(w) + ' series · ' + fmtDuration(workoutDuration(w)) + '</small></span>' +
      '<span class="wi-side"><strong>' + fmtVolume(workoutVolumeKg(w), true, 0) + '</strong><small>' + fmtTime(w.startedAt) + '</small></span>' +
    '</button>';
  }

  // ---------- Rutinas ----------
  function renderRoutines() {
    return '<div class="view tab-view">' +
      '<header class="top-bar"><div class="page-title">Rutinas</div><button class="btn btn-primary btn-sm" data-action="new-routine">' + icon('plus', 16) + ' Nueva</button></header>' +
      '<main class="content">' +
        (data.routines.length
          ? '<p class="muted small-text mb-12">Toca una rutina para ver el detalle o pulsa ▶ para empezar directamente.</p>' + data.routines.map(renderRoutineCard).join('')
          : emptyState('dumbbell', 'Crea tu primera rutina', 'Agrupa tus ejercicios con series y repeticiones objetivo para empezar a entrenar en segundos.', '<button class="btn btn-primary btn-sm" data-action="new-routine">' + icon('plus', 16) + ' Crear rutina</button>')) +
      '</main>' +
    '</div>';
  }

  function renderRoutineEditor() {
    const s = state.screen, d = s.draft;
    const rows = d.exercises.map(re => {
      const ex = getExercise(re.exerciseId);
      const m = getMuscle(ex.muscle);
      return '<div class="re-card card" data-re-id="' + esc(re.id) + '">' +
        '<div class="re-main"><span class="muscle-dot" style="background:' + m.color + '"></span><div><strong>' + esc(ex.name) + '</strong><small>' + esc(m.name) + ' · ' + esc(ex.equipment) + '</small></div></div>' +
        '<div class="re-fields">' +
          '<label class="mini-field"><span>Series</span><input type="text" inputmode="numeric" data-re-field="sets" value="' + esc(re.sets) + '" autocomplete="off"></label>' +
          '<span class="re-x">×</span>' +
          '<label class="mini-field"><span>Reps</span><input type="text" inputmode="numeric" data-re-field="reps" value="' + esc(re.reps) + '" autocomplete="off"></label>' +
          '<button class="icon-btn subtle danger" data-action="routine-remove-ex" data-re-id="' + esc(re.id) + '" aria-label="Quitar ejercicio">' + icon('trash', 18) + '</button>' +
        '</div>' +
      '</div>';
    }).join('');
    return '<div class="screen">' +
      '<header class="top-bar sub-bar"><button class="icon-btn" data-action="routine-cancel" aria-label="Volver">' + icon('back', 22) + '</button><div class="sub-title">' + (s.isNew ? 'Nueva rutina' : 'Editar rutina') + '</div><button class="btn btn-primary btn-sm" data-action="routine-save">Guardar</button></header>' +
      '<main class="content">' +
        '<label class="field-label" for="routine-name">Nombre de la rutina</label>' +
        '<input class="text-input big-input" id="routine-name" data-r-name type="text" maxlength="40" placeholder="Ej. Empuje A" value="' + esc(d.name) + '" autocomplete="off">' +
        '<div class="section-head mt-20"><h2>Ejercicios</h2><span class="muted tiny">' + d.exercises.length + ' ejercicios</span></div>' +
        (d.exercises.length ? rows : '<div class="card pad muted small-text mb-12">Añade ejercicios con sus series y repeticiones objetivo.</div>') +
        '<button class="btn btn-outline btn-block" data-action="open-picker" data-context="routine">' + icon('plus', 18) + ' Añadir ejercicio</button>' +
      '</main>' +
    '</div>';
  }

  // ---------- Biblioteca de ejercicios ----------
  function libraryListHtml() {
    const s = state.screen || {};
    const muscle = s.muscle || 'all';
    const list = allExercises().filter(e => (muscle === 'all' || e.muscle === muscle) && matchesQuery(e.name, s.query || ''));
    const count = '<div class="muted tiny mb-8" id="library-count">' + list.length + (list.length === 1 ? ' ejercicio' : ' ejercicios') + '</div>';
    if (!list.length) return count + '<div class="card pad muted small-text">No se encontraron ejercicios. Prueba con otro término o crea uno personalizado.</div>';
    return count + '<div class="list card">' + list.map(e => {
      const m = getMuscle(e.muscle);
      return '<button class="list-row" data-action="open-exercise-detail" data-exercise="' + esc(e.id) + '">' +
        '<span class="muscle-dot" style="background:' + m.color + '"></span>' +
        '<span class="lr-main"><strong>' + esc(e.name) + '</strong><small>' + esc(m.name) + ' · ' + esc(e.equipment) + (e.custom ? ' · Personalizado' : '') + '</small></span>' +
        icon('right', 18) + '</button>';
    }).join('') + '</div>';
  }
  function renderLibrary() {
    const s = state.screen;
    return '<div class="screen">' +
      '<header class="top-bar sub-bar"><button class="icon-btn" data-action="screen-back" aria-label="Volver">' + icon('back', 22) + '</button><div class="sub-title">Ejercicios</div><button class="btn btn-ghost btn-sm" data-action="open-custom-exercise">' + icon('plus', 16) + ' Crear</button></header>' +
      '<main class="content">' +
        '<div class="search-wrap">' + icon('search', 18) + '<input class="text-input search-input" id="library-search" data-library-search type="search" placeholder="Buscar ejercicio…" value="' + esc(s.query || '') + '" autocomplete="off" autocorrect="off" spellcheck="false"></div>' +
        '<div class="chips-scroll">' + muscleChips(s.muscle || 'all', 'library-muscle') + '</div>' +
        '<div id="library-list">' + libraryListHtml() + '</div>' +
      '</main>' +
    '</div>';
  }
  function updateLibraryList() {
    const wrap = $('#library-list');
    if (wrap && state.screen && state.screen.name === 'exercises') wrap.innerHTML = libraryListHtml();
  }
  // ---------- Entrenamiento activo ----------
  function timeOfDayName() {
    const h = new Date().getHours();
    if (h < 5) return 'Entrenamiento nocturno';
    if (h < 12) return 'Entrenamiento matutino';
    if (h < 19) return 'Entrenamiento vespertino';
    return 'Entrenamiento nocturno';
  }
  function prefillSets(exerciseId, count, targetReps) {
    const last = lastPerformance(exerciseId);
    const lastSets = last ? last.sets : [];
    const sets = [];
    for (let i = 0; i < count; i++) {
      const ls = lastSets.length ? lastSets[Math.min(i, lastSets.length - 1)] : null;
      sets.push({
        weight: ls ? (Number(ls.weight) || 0) : null,
        reps: ls ? (Number(ls.reps) || null) : (targetReps ? Number(targetReps) : null),
        done: false,
        type: 'normal'
      });
    }
    return sets;
  }
  function buildWorkoutFromRoutine(routine) {
    return {
      id: uid('w'), name: routine.name, routineId: routine.id, startedAt: Date.now(),
      exercises: routine.exercises.map(re => ({ eid: uid('ue'), exerciseId: re.exerciseId, notes: '', sets: prefillSets(re.exerciseId, re.sets, re.reps) }))
    };
  }
  function activateWorkout(w) {
    data.activeWorkout = w;
    state.activeOpen = true;
    state.screen = null;
    state.modal = null;
    state.picker = null;
    state.rest = { endAt: 0, duration: 0, notified: true };
    saveData(true);
    render();
  }
  function withActiveGuard(fn) {
    if (data.activeWorkout) {
      state.modal = {
        type: 'confirm', title: 'Entrenamiento en curso',
        message: 'Tienes un entrenamiento sin terminar («' + data.activeWorkout.name + '»). Si empiezas otro, se descartará el actual.',
        confirmLabel: 'Descartar y empezar', danger: true,
        action: () => { state.modal = null; fn(); }
      };
      render();
    } else fn();
  }
  function startEmptyWorkout() {
    withActiveGuard(() => activateWorkout({ id: uid('w'), name: timeOfDayName(), routineId: null, startedAt: Date.now(), exercises: [] }));
  }
  function startRoutine(routineId) {
    const r = data.routines.find(x => x.id === routineId);
    if (!r) { toast('Rutina no encontrada'); return; }
    withActiveGuard(() => activateWorkout(buildWorkoutFromRoutine(r)));
  }
  function repeatWorkout(workoutId) {
    const w = data.workouts.find(x => x.id === workoutId);
    if (!w) return;
    state.modal = null;
    withActiveGuard(() => activateWorkout({
      id: uid('w'), name: w.name, routineId: w.routineId || null, startedAt: Date.now(),
      exercises: (w.exercises || []).map(ex => ({
        eid: uid('ue'), exerciseId: ex.exerciseId, notes: '',
        sets: (ex.sets || []).length ? ex.sets.map(s => ({ weight: Number(s.weight) || 0, reps: Number(s.reps) || null, done: false, type: s.type || 'normal' })) : prefillSets(ex.exerciseId, 3, null)
      }))
    }));
  }
  function resumeWorkout() {
    if (!data.activeWorkout) return Refresh();
    state.activeOpen = true;
    state.modal = null;
    render();
  }
  function Refresh() { render(); }
  function minimizeWorkout() {
    // Al minimizar volvemos a Inicio, donde el banner «Entrenamiento en curso» permite reanudar.
    state.activeOpen = false;
    state.modal = null;
    state.tab = 'home';
    state.screen = null;
    saveData(true);
    render();
  }

  function renderActive() {
    const w = data.activeWorkout;
    const cards = w.exercises.map(renderActiveExercise).join('');
    const restOn = !!(state.rest.endAt && Date.now() < state.rest.endAt);
    const restRemain = restOn ? state.rest.endAt - Date.now() : 0;
    const restPct = restOn ? clamp((1 - restRemain / (Math.max(1, state.rest.duration) * 1000)) * 100, 0, 100) : 0;
    return '<div class="active-screen">' +
      '<header class="top-bar active-header">' +
        '<button class="icon-btn" data-action="minimize-workout" aria-label="Minimizar entrenamiento">' + icon('back', 22) + '</button>' +
        '<div class="active-title"><button class="title-btn" data-action="rename-workout">' + esc(w.name) + icon('edit', 13) + '</button><span class="active-clock" data-elapsed>' + fmtElapsed(Date.now() - w.startedAt) + '</span></div>' +
        '<button class="icon-btn" data-action="open-workout-menu" aria-label="Más opciones">' + icon('more', 22) + '</button>' +
      '</header>' +
      '<main class="content active-body">' +
        '<div class="active-meta"><span>' + esc(fmtDateMed(w.startedAt)) + '</span><span>·</span><span>' + w.exercises.length + (w.exercises.length === 1 ? ' ejercicio' : ' ejercicios') + '</span><span>·</span><span>' + unit().toUpperCase() + '</span></div>' +
        (w.exercises.length ? cards
          : '<div class="empty card"><div class="empty-ic">' + icon('dumbbell', 26) + '</div><h3>Empieza tu entrenamiento</h3><p>Añade un ejercicio para registrar tus series. Los pesos de tu última sesión se rellenan solos.</p></div>') +
        '<button class="btn btn-outline btn-block mt-12" data-action="open-picker" data-context="workout">' + icon('plus', 18) + ' Añadir ejercicio</button>' +
      '</main>' +
      '<div class="rest-bar' + (restOn ? '' : ' hidden') + '" id="rest-bar" aria-live="polite"><div class="rest-fill" id="rest-fill" style="width:' + restPct + '%"></div>' +
        '<div class="rest-content"><span class="rest-label">' + icon('timer', 16) + ' Descanso</span><strong id="rest-time">' + fmtClock(restRemain) + '</strong>' +
        '<span class="rest-actions"><button class="rest-btn" data-action="rest-minus">−15 s</button><button class="rest-btn" data-action="rest-plus">+15 s</button><button class="rest-btn primary" data-action="rest-skip">Saltar</button></span></div></div>' +
      '<footer class="active-footer"><button class="btn btn-primary btn-block btn-lg" data-action="finish-workout">' + icon('check', 20) + ' Terminar entrenamiento</button></footer>' +
    '</div>';
  }

  function renderActiveExercise(e) {
    const ex = getExercise(e.exerciseId);
    const m = getMuscle(ex.muscle);
    const last = lastPerformance(e.exerciseId);
    const prevSets = last ? last.sets : [];
    const lastText = last
      ? 'Última vez: ' + prevSets.slice(0, 6).map(s => fmtWeight(s.weight, false, 1) + ' × ' + s.reps).join(', ') + ' ' + unit() + (prevSets.length > 6 ? '…' : '')
      : 'Sin registros previos';
    const rows = e.sets.map((s, i) => {
      const prev = prevSets[i];
      const prevHtml = prev ? fmtWeight(prev.weight, false, 1) + '×' + prev.reps : '—';
      const mark = s.type === 'warmup' ? 'W' : s.type === 'failure' ? 'F' : s.type === 'drop' ? 'D' : '';
      return '<div class="set-row t-' + (s.type || 'normal') + ' ' + (s.done ? 'done' : '') + '" data-set-idx="' + i + '">' +
        '<button class="set-num" data-action="open-set-menu" data-eid="' + esc(e.eid) + '" data-idx="' + i + '" aria-label="Opciones de la serie ' + (i + 1) + '">' + (mark ? '<i>' + mark + '</i>' : '') + '<span>' + (i + 1) + '</span></button>' +
        '<span class="set-prev">' + prevHtml + '</span>' +
        '<input class="set-input" type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" onfocus="this.select()" data-set-field="weight" value="' + esc(weightInput(s.weight)) + '" placeholder="0" aria-label="Peso serie ' + (i + 1) + '">' +
        '<input class="set-input" type="text" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false" onfocus="this.select()" data-set-field="reps" value="' + (s.reps == null ? '' : esc(String(s.reps))) + '" placeholder="0" aria-label="Repeticiones serie ' + (i + 1) + '">' +
        '<button class="set-check ' + (s.done ? 'checked' : '') + '" data-action="toggle-set" data-eid="' + esc(e.eid) + '" data-idx="' + i + '" aria-label="' + (s.done ? 'Desmarcar' : 'Completar') + ' serie ' + (i + 1) + '">' + icon('check', 18) + '</button>' +
      '</div>';
    }).join('');
    return '<section class="ex-card card" data-eid="' + esc(e.eid) + '">' +
      '<div class="ex-head"><div class="ex-title"><h3><button class="link-title" data-action="open-exercise-detail" data-exercise="' + esc(ex.id) + '">' + esc(ex.name) + '</button></h3>' +
        '<span class="ex-sub"><i class="muscle-dot sm" style="background:' + m.color + '"></i>' + esc(m.name) + ' · ' + esc(ex.equipment) + '</span></div>' +
        '<button class="icon-btn subtle" data-action="open-exercise-menu" data-eid="' + esc(e.eid) + '" aria-label="Opciones del ejercicio">' + icon('more', 20) + '</button></div>' +
      '<div class="ex-last">' + esc(lastText) + '</div>' +
      (e.notes ? '<div class="ex-note">' + icon('note', 13) + '<span>' + esc(e.notes) + '</span></div>' : '') +
      '<div class="set-table"><div class="set-row set-head"><span>Serie</span><span>Anterior</span><span>' + unit().toUpperCase() + '</span><span>Reps</span><span></span></div>' + rows + '</div>' +
      '<button class="add-set-btn" data-action="add-set" data-eid="' + esc(e.eid) + '">' + icon('plus', 16) + ' Añadir serie</button>' +
    '</section>';
  }

  function toggleSetDone(eid, idx) {
    const w = data.activeWorkout; if (!w) return;
    const ex = w.exercises.find(e => e.eid === eid); if (!ex) return;
    const s = ex.sets[idx]; if (!s) return;
    if (!s.done) {
      if (!(Number(s.reps) > 0)) {
        toast('Ingresa las repeticiones para completar la serie');
        const row = document.querySelector('.ex-card[data-eid="' + cssEsc(eid) + '"] .set-row[data-set-idx="' + idx + '"] input[data-set-field="reps"]');
        if (row) row.focus();
        return;
      }
      if (s.weight == null) s.weight = 0;
      s.done = true;
      if (data.settings.autoRest && s.type !== 'warmup' && data.settings.restSeconds > 0) startRest(data.settings.restSeconds);
      saveData(true);
      render();
      // llevar la vista a la siguiente serie pendiente
      const next = ex.sets[idx + 1];
      if (next && !next.done) {
        requestAnimationFrame(() => {
          const inp = document.querySelector('.ex-card[data-eid="' + cssEsc(eid) + '"] .set-row[data-set-idx="' + (idx + 1) + '"] input[data-set-field="weight"]');
          if (inp) inp.focus({ preventScroll: true });
        });
      }
    } else {
      s.done = false;
      saveData(true);
      render();
    }
  }
  function cssEsc(s) { return String(s).replace(/["\\]/g, '\\$&'); }

  function addSet(eid) {
    const w = data.activeWorkout; if (!w) return;
    const ex = w.exercises.find(e => e.eid === eid); if (!ex) return;
    // Hereda de la última serie con peso registrado (la que se acaba de trabajar); si no, de la última serie.
    const withWeight = ex.sets.slice().reverse().find(s => s.weight != null);
    const src = withWeight || ex.sets[ex.sets.length - 1];
    ex.sets.push(src
      ? { weight: src.weight, reps: src.reps, done: false, type: 'normal' }
      : { weight: null, reps: null, done: false, type: 'normal' });
    saveData(true);
    render();
    requestAnimationFrame(() => {
      const rows = document.querySelectorAll('.ex-card[data-eid="' + cssEsc(eid) + '"] .set-row:not(.set-head)');
      const lastRow = rows[rows.length - 1];
      if (lastRow) lastRow.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
  }
  function removeSet(eid, idx) {
    const w = data.activeWorkout; if (!w) return;
    const ex = w.exercises.find(e => e.eid === eid); if (!ex) return;
    if (ex.sets.length <= 1) { toast('Cada ejercicio necesita al menos una serie'); return; }
    ex.sets.splice(idx, 1);
    state.modal = null;
    saveData(true);
    render();
  }
  function setSetType(eid, idx, type) {
    const w = data.activeWorkout; if (!w) return;
    const ex = w.exercises.find(e => e.eid === eid); if (!ex) return;
    const s = ex.sets[idx]; if (!s) return;
    s.type = type;
    state.modal = null;
    saveData(true);
    render();
  }
  function requestRemoveActiveExercise(eid) {
    const w = data.activeWorkout; if (!w) return;
    const ex = w.exercises.find(e => e.eid === eid); if (!ex) return;
    const name = getExercise(ex.exerciseId).name;
    const hasDone = ex.sets.some(s => s.done);
    const doIt = () => {
      w.exercises = w.exercises.filter(e => e.eid !== eid);
      state.modal = null;
      saveData(true);
      render();
      toast('Ejercicio eliminado');
    };
    if (hasDone) {
      state.modal = { type: 'confirm', title: 'Eliminar ejercicio', message: 'Se perderán las series registradas de «' + name + '».', confirmLabel: 'Eliminar', danger: true, action: doIt };
      render();
    } else doIt();
  }
  function finishWorkout() {
    const w = data.activeWorkout; if (!w) return;
    const cleaned = {
      id: w.id, name: w.name || 'Entrenamiento', routineId: w.routineId || null,
      startedAt: w.startedAt, finishedAt: Date.now(), exercises: []
    };
    w.exercises.forEach(ex => {
      const sets = ex.sets.filter(s => s.done && Number(s.reps) > 0).map(s => ({
        weight: Number(s.weight) || 0, reps: Number(s.reps) || 0, done: true, type: s.type || 'normal'
      }));
      if (sets.length) cleaned.exercises.push({ exerciseId: ex.exerciseId, notes: ex.notes || '', sets: sets });
    });
    if (!cleaned.exercises.length) { toast('Completa al menos una serie para terminar el entrenamiento'); return; }
    const prs = computePRsForWorkout(cleaned, data.workouts);
    data.workouts.push(cleaned);
    data.activeWorkout = null;
    state.activeOpen = false;
    state.rest = { endAt: 0, duration: 0, notified: true };
    state.screen = null;
    state.picker = null;
    state.tab = 'home';
    state.modal = { type: 'summary', workoutId: cleaned.id, prs: prs };
    saveData(true);
    render();
  }
  function requestDiscardWorkout() {
    state.modal = {
      type: 'confirm', title: 'Descartar entrenamiento',
      message: 'Se perderá todo lo que hayas registrado en este entrenamiento. Esta acción no se puede deshacer.',
      confirmLabel: 'Descartar', danger: true,
      action: () => {
        data.activeWorkout = null;
        state.activeOpen = false;
        state.rest = { endAt: 0, duration: 0, notified: true };
        state.modal = null;
        saveData(true);
        render();
        toast('Entrenamiento descartado');
      }
    };
    render();
  }

  // ---------- Descanso y cronómetro ----------
  function ensureAudio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!state.audioCtx) state.audioCtx = new AC();
      if (state.audioCtx.state === 'suspended') state.audioCtx.resume();
    } catch (e) { /* sin audio */ }
  }
  function startRest(seconds) {
    ensureAudio();
    state.rest = { endAt: Date.now() + seconds * 1000, duration: seconds, notified: false };
    tick();
  }
  function restPlus() {
    if (!state.rest.endAt) return;
    state.rest.endAt += 15000;
    state.rest.duration += 15;
    if (state.rest.notified) { state.rest.notified = false; state.rest.endAt = Date.now() + 15000; state.rest.duration = 15; }
    tick();
  }
  function restMinus() {
    if (!state.rest.endAt) return;
    state.rest.endAt -= 15000;
    state.rest.duration = Math.max(1, state.rest.duration - 15);
    if (state.rest.endAt <= Date.now()) { state.rest.endAt = 0; state.rest.notified = true; }
    tick();
  }
  function restSkip() {
    state.rest.endAt = 0;
    state.rest.notified = true;
    tick();
  }
  function notifyRestDone() {
    if (data.settings.sound) {
      try {
        ensureAudio();
        const ctx = state.audioCtx;
        if (ctx) {
          [0, 0.19, 0.38].forEach((t, i) => {
            const o = ctx.createOscillator(), g = ctx.createGain();
            o.type = 'sine';
            o.frequency.value = i === 2 ? 1046 : 784;
            const at = ctx.currentTime + t;
            g.gain.setValueAtTime(0.0001, at);
            g.gain.exponentialRampToValueAtTime(0.28, at + 0.02);
            g.gain.exponentialRampToValueAtTime(0.0001, at + 0.17);
            o.connect(g); g.connect(ctx.destination);
            o.start(at); o.stop(at + 0.19);
          });
        }
      } catch (e) { /* sin sonido */ }
    }
    if (navigator.vibrate) { try { navigator.vibrate([120, 60, 120]); } catch (e) { /* sin vibración */ } }
    toast('¡Descanso terminado!');
  }
  function tick() {
    const el = document.querySelector('[data-elapsed]');
    if (el && data.activeWorkout) el.textContent = fmtElapsed(Date.now() - data.activeWorkout.startedAt);
    const bar = document.getElementById('rest-bar');
    if (!bar) return;
    const now = Date.now();
    if (state.rest.endAt && now < state.rest.endAt) {
      const remain = state.rest.endAt - now;
      bar.classList.remove('hidden');
      const timeEl = bar.querySelector('#rest-time');
      if (timeEl) timeEl.textContent = fmtClock(remain);
      const fill = bar.querySelector('#rest-fill');
      if (fill) fill.style.width = clamp((1 - remain / (Math.max(1, state.rest.duration) * 1000)) * 100, 0, 100) + '%';
    } else if (state.rest.endAt && !state.rest.notified) {
      state.rest.notified = true;
      bar.classList.add('hidden');
      notifyRestDone();
    } else {
      bar.classList.add('hidden');
    }
  }

  // ---------- Selector de ejercicios ----------
  function pickerListHtml() {
    const p = state.picker || { query: '', muscle: 'all', context: 'workout' };
    const muscle = p.muscle || 'all';
    const list = allExercises().filter(e => (muscle === 'all' || e.muscle === muscle) && matchesQuery(e.name, p.query || ''));
    if (!list.length) return '<div class="pad muted small-text">Sin resultados. Prueba otro término o crea un ejercicio personalizado.</div>';
    return '<div class="list">' + list.map(e => {
      const m = getMuscle(e.muscle);
      return '<button class="list-row" data-action="picker-pick" data-exercise="' + esc(e.id) + '">' +
        '<span class="muscle-dot" style="background:' + m.color + '"></span>' +
        '<span class="lr-main"><strong>' + esc(e.name) + '</strong><small>' + esc(m.name) + ' · ' + esc(e.equipment) + (e.custom ? ' · Personalizado' : '') + '</small></span>' +
        icon('plus', 18) + '</button>';
    }).join('') + '</div>';
  }
  function updatePickerList() {
    const el = $('#picker-list');
    if (el && state.picker) el.innerHTML = pickerListHtml();
  }
  function openPicker(context) {
    state.picker = { query: '', muscle: 'all', context: context || 'workout' };
    state.modal = { type: 'picker' };
    render();
  }
  function pickExercise(exerciseId) {
    const ctx = state.picker ? state.picker.context : 'workout';
    if (ctx === 'routine') {
      const draft = state.screen && state.screen.draft;
      if (!draft) return;
      if (draft.exercises.some(re => re.exerciseId === exerciseId)) { toast('Ese ejercicio ya está en la rutina'); return; }
      draft.exercises.push({ id: uid('re'), exerciseId: exerciseId, sets: 3, reps: 10 });
      state.picker = null; state.modal = null;
      render();
      return;
    }
    const w = data.activeWorkout; if (!w) return;
    if (w.exercises.some(e => e.exerciseId === exerciseId)) {
      state.picker = null; state.modal = null;
      render();
      toast('Ese ejercicio ya está en el entrenamiento');
      return;
    }
    w.exercises.push({ eid: uid('ue'), exerciseId: exerciseId, notes: '', sets: prefillSets(exerciseId, 3, null) });
    state.picker = null; state.modal = null;
    saveData(true);
    render();
    requestAnimationFrame(() => {
      const cards = $$('.ex-card');
      const target = cards[cards.length - 1];
      if (target) target.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
  }
  // ---------- Historial ----------
  function renderHistory() {
    const md = new Date(state.historyMonth);
    const y = md.getFullYear(), m = md.getMonth();
    const monthLabel = cap(new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric' }).format(md));
    const offset = (new Date(y, m, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const todayKey = dayKey(Date.now());
    const workoutDays = {};
    data.workouts.forEach(w => { workoutDays[dayKey(w.startedAt)] = true; });
    let cells = '';
    for (let i = 0; i < offset; i++) cells += '<span class="cal-cell blank"></span>';
    for (let d = 1; d <= daysInMonth; d++) {
      const key = y + '-' + pad2(m + 1) + '-' + pad2(d);
      const has = !!workoutDays[key];
      const sel = state.historyDateFilter === key;
      cells += '<button class="cal-cell ' + (has ? 'has' : '') + (key === todayKey ? ' today' : '') + (sel ? ' selected' : '') + '" data-action="cal-day" data-date="' + key + '" aria-label="' + d + '">' +
        '<span>' + d + '</span>' + (has ? '<i></i>' : '') + '</button>';
    }
    const thisMonthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
    const nextDisabled = state.historyMonth >= thisMonthStart;
    const weekdayHeads = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(x => '<span class="cal-head">' + x + '</span>').join('');
    const monthCount = data.workouts.filter(w => { const d = new Date(w.startedAt); return d.getFullYear() === y && d.getMonth() === m; }).length;
    const all = data.workouts.slice().sort((a, b) => b.startedAt - a.startedAt);
    const filter = state.historyDateFilter;
    const list = filter ? all.filter(w => dayKey(w.startedAt) === filter) : all;
    let listHtml;
    if (filter) {
      listHtml = '<div class="filter-row"><button class="chip active" data-action="clear-history-filter">' + esc(cap(fmtDateMed(isoToTs(filter)))) + ' ' + icon('x', 14) + '</button><span class="muted tiny">' + list.length + (list.length === 1 ? ' entrenamiento' : ' entrenamientos') + '</span></div>';
    }
    if (list.length) listHtml += list.map(w => workoutItem(w)).join('');
    else if (filter) listHtml += '<div class="card pad"><p class="muted small-text mb-8">No hay entrenamientos registrados el ' + esc(fmtDateMed(isoToTs(filter))) + '.</p><button class="link-btn" data-action="clear-history-filter">Ver todos</button></div>';
    else listHtml = emptyState('calendar', 'Aún no hay historial', 'Cuando termines un entrenamiento aparecerá aquí, con su volumen, duración y detalles.', '<button class="btn btn-primary btn-sm" data-action="start-empty-workout">' + icon('plus', 16) + ' Empezar ahora</button>');

    return '<div class="view tab-view">' +
      '<header class="top-bar"><div class="page-title">Historial</div><span class="pill">' + monthCount + (monthCount === 1 ? ' entreno' : ' entrenos') + '</span></header>' +
      '<main class="content">' +
        '<section class="card cal-card">' +
          '<div class="cal-top"><button class="icon-btn subtle" data-action="cal-prev" aria-label="Mes anterior">' + icon('back', 20) + '</button>' +
          '<strong>' + esc(monthLabel) + '</strong>' +
          '<button class="icon-btn subtle" data-action="cal-next" aria-label="Mes siguiente" ' + (nextDisabled ? 'disabled' : '') + '>' + icon('right', 20) + '</button></div>' +
          '<div class="cal-grid">' + weekdayHeads + cells + '</div>' +
        '</section>' +
        '<section class="section">' +
          '<div class="section-head"><h2>Entrenamientos</h2>' + (!filter ? '<span class="muted tiny">' + all.length + ' en total</span>' : '') + '</div>' +
          '<div class="workout-list">' + listHtml + '</div>' +
        '</section>' +
      '</main>' +
    '</div>';
  }
  function setCalMonth(delta) {
    const d = new Date(state.historyMonth);
    const next = new Date(d.getFullYear(), d.getMonth() + delta, 1);
    const thisMonthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
    if (delta > 0 && next.getTime() > thisMonthStart) return;
    state.historyMonth = next.getTime();
    state.historyDateFilter = null;
    render();
  }

  // ---------- Progreso ----------
  function fmtTotalHours(ms) {
    if (!(ms > 0)) return '0 h';
    const hours = ms / 3600000;
    if (hours >= 1) return fmtNum(hours, hours >= 10 ? 0 : 1) + ' h';
    return Math.max(1, Math.round(ms / 60000)) + ' min';
  }
  function compactNum(n) {
    const abs = Math.abs(n || 0);
    if (abs >= 1000000) return fmtNum(n / 1000000, 1) + 'M';
    if (abs >= 1000) return fmtNum(n / 1000, 1) + 'k';
    return fmtNum(n, abs < 10 ? 1 : 0);
  }
  function exercisesWithHistory() {
    const map = {};
    data.workouts.forEach(w => (w.exercises || []).forEach(ex => {
      if (!workingSets(ex).length) return;
      const cur = map[ex.exerciseId];
      if (!cur || w.startedAt > cur.ts) map[ex.exerciseId] = { ts: w.startedAt };
    }));
    return Object.keys(map).map(id => ({ id: id, ts: map[id].ts, name: getExercise(id).name })).sort((a, b) => b.ts - a.ts);
  }
  function allRecords() {
    const ids = {};
    data.workouts.forEach(w => (w.exercises || []).forEach(ex => { if (workingSets(ex).length) ids[ex.exerciseId] = true; }));
    return Object.keys(ids).map(id => {
      const ex = getExercise(id);
      const h = exerciseHistory(id);
      return { id: id, name: ex.name, muscle: getMuscle(ex.muscle), records: h.records, sessions: h.sessions.length };
    }).sort((a, b) => a.name.localeCompare(b.name, 'es'));
  }
  function recCard(label, value, sub) {
    return '<div class="rec-card card"><span class="rec-label">' + esc(label) + '</span><strong class="rec-value">' + esc(value) + '</strong>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>';
  }
  function recordCardsHtml(records) {
    const r = records;
    return '<div class="rec-grid">' +
      recCard('Peso máximo', r.maxWeight.has ? fmtWeight(r.maxWeight.value, true, 1) : '—', r.maxWeight.has ? '× ' + r.maxWeight.reps + ' reps · ' + fmtDayShort(isoToTs(r.maxWeight.date)) : 'Sin registros') +
      recCard('1RM estimado', r.best1rm.has ? fmtWeight(r.best1rm.value, true, 1) : '—', r.best1rm.has ? fmtNum(toDisp(r.best1rm.weight), 1) + ' × ' + r.best1rm.reps + ' · ' + fmtDayShort(isoToTs(r.best1rm.date)) : 'Sin registros') +
      recCard('Mejor volumen', r.bestVolume.has ? fmtVolume(r.bestVolume.value, true, 0) : '—', r.bestVolume.has ? 'En una sesión · ' + fmtDayShort(isoToTs(r.bestVolume.date)) : 'Sin registros') +
      recCard('Más reps (serie)', r.maxReps.has ? String(r.maxReps.value) : '—', r.maxReps.has ? (r.maxReps.weight > 0 ? fmtWeight(r.maxReps.weight, true, 1) + ' · ' : '') + fmtDayShort(isoToTs(r.maxReps.date)) : 'Sin registros') +
    '</div>';
  }
  function exercisePoints(sessions, metric) {
    return sessions.map(s => ({ label: fmtDayShort(s.ts), y: round(toDisp(metric === 'e1rm' ? s.best1rm : s.maxWeight), 2) })).filter(p => p.y > 0);
  }

  function renderStats() {
    const totalWorkouts = data.workouts.length;
    const totalVolKg = data.workouts.reduce((a, w) => a + workoutVolumeKg(w), 0);
    const totalMs = data.workouts.reduce((a, w) => a + workoutDuration(w), 0);
    const streak = weeklyStreak();
    const muscles = muscleSetsSince(Date.now() - 30 * 86400000);
    const muscleTotal = muscles.reduce((a, m) => a + m.count, 0);
    const muscleHtml = muscles.length
      ? '<div class="hbars">' + muscles.map(m =>
          '<div class="hbar-row"><span class="hbar-label"><i style="background:' + m.color + '"></i>' + esc(m.name) + '</span>' +
          '<span class="hbar-track"><i style="width:' + Math.max(6, Math.round((m.count / muscles[0].count) * 100)) + '%;background:' + m.color + '"></i></span>' +
          '<span class="hbar-val">' + m.count + '</span></div>'
        ).join('') + '</div>'
      : '<p class="muted small-text">Sin series registradas en los últimos 30 días.</p>';

    const exList = exercisesWithHistory();
    let exProgressHtml;
    if (!exList.length) {
      exProgressHtml = '<p class="muted small-text">Completa entrenamientos con peso para ver tu progresión por ejercicio.</p>';
    } else {
      if (!exList.some(x => x.id === state.statsExerciseId)) state.statsExerciseId = exList[0].id;
      const cur = exList.find(x => x.id === state.statsExerciseId) || exList[0];
      const h = exerciseHistory(cur.id);
      const options = exList.map(x => '<option value="' + esc(x.id) + '" ' + (x.id === cur.id ? 'selected' : '') + '>' + esc(x.name) + '</option>').join('');
      exProgressHtml =
        '<select class="text-input select-input" id="stats-ex-select" aria-label="Elegir ejercicio">' + options + '</select>' +
        '<div class="row-between mt-12"><span class="muted tiny">Métrica</span>' +
          segmented([{ value: 'e1rm', label: '1RM est.' }, { value: 'maxWeight', label: 'Peso máx.' }], state.statsExerciseMetric, 'stats-ex-metric', 'metric') +
        '</div>' +
        '<div class="chart-wrap mt-8"><canvas id="stats-ex-chart"></canvas></div>' +
        '<div class="mini-rec-row">' +
          '<div><small>Peso máx.</small><strong>' + (h.records.maxWeight.has ? fmtWeight(h.records.maxWeight.value, true, 1) : '—') + '</strong></div>' +
          '<div><small>1RM est.</small><strong>' + (h.records.best1rm.has ? fmtWeight(h.records.best1rm.value, true, 1) : '—') + '</strong></div>' +
          '<div><small>Mejor volumen</small><strong>' + (h.records.bestVolume.has ? fmtVolume(h.records.bestVolume.value, true, 0) : '—') + '</strong></div>' +
        '</div>';
    }

    const records = allRecords();
    const recordsHtml = records.length
      ? '<div class="records-list">' + records.map(r =>
          '<div class="record-row"><div class="rr-head"><i class="muscle-dot sm" style="background:' + r.muscle.color + '"></i><strong>' + esc(r.name) + '</strong><small>' + r.sessions + (r.sessions === 1 ? ' sesión' : ' sesiones') + '</small></div>' +
          '<div class="rr-stats">' +
            '<span><em>Peso</em>' + (r.records.maxWeight.has ? fmtWeight(r.records.maxWeight.value, true, 1) + ' × ' + r.records.maxWeight.reps : '—') + '</span>' +
            '<span><em>1RM est.</em>' + (r.records.best1rm.has ? fmtWeight(r.records.best1rm.value, true, 1) : '—') + '</span>' +
            '<span><em>Volumen</em>' + (r.records.bestVolume.has ? fmtVolume(r.records.bestVolume.value, true, 0) : '—') + '</span>' +
          '</div></div>'
        ).join('') + '</div>'
      : '<p class="muted small-text">Tus récords personales aparecerán aquí automáticamente.</p>';

    const bwSorted = data.bodyweight.slice().sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
    const bwLatest = bwSorted[bwSorted.length - 1];
    const bwFirst = bwSorted[0];
    let bwDelta = '';
    if (bwLatest && bwFirst && bwSorted.length > 1) {
      const dv = toDisp(bwLatest.weight - bwFirst.weight);
      bwDelta = (dv > 0 ? '+' : '') + fmtNum(dv, 1) + ' ' + unit() + ' desde el inicio';
    }
    const bwHtml = '<div class="row-between"><div>' +
        (bwLatest ? '<strong class="big-value">' + fmtWeight(bwLatest.weight, true, 1) + '</strong><div class="muted tiny">' + esc(fmtDateMed(isoToTs(bwLatest.date))) + (bwDelta ? ' · ' + esc(bwDelta) : '') + '</div>' : '<p class="muted small-text">Aún no registras tu peso corporal.</p>') +
      '</div><button class="btn btn-outline btn-sm" data-action="open-bodyweight">' + icon('plus', 16) + ' Registrar</button></div>' +
      '<div class="chart-wrap mt-8"><canvas id="bw-chart"></canvas></div>';

    return '<div class="view tab-view">' +
      '<header class="top-bar"><div class="page-title">Progreso</div><span class="pill">' + unit().toUpperCase() + '</span></header>' +
      '<main class="content">' +
        '<div class="stat-grid">' +
          '<div class="stat-card card"><span class="stat-ic">' + icon('dumbbell', 18) + '</span><strong>' + fmtInt(totalWorkouts) + '</strong><small>Entrenamientos</small></div>' +
          '<div class="stat-card card"><span class="stat-ic">' + icon('chartUp', 18) + '</span><strong>' + fmtVolume(totalVolKg, false, 0) + '</strong><small>' + unit() + ' de volumen</small></div>' +
          '<div class="stat-card card"><span class="stat-ic">' + icon('clock', 18) + '</span><strong>' + esc(fmtTotalHours(totalMs)) + '</strong><small>Tiempo entrenando</small></div>' +
          '<div class="stat-card card"><span class="stat-ic">' + icon('flame', 18) + '</span><strong>' + streak + '</strong><small>' + (streak === 1 ? 'Semana de racha' : 'Semanas de racha') + '</small></div>' +
        '</div>' +

        '<section class="card pad chart-card">' +
          '<div class="row-between mb-8"><div><h2 class="card-title">Progreso semanal</h2><small class="muted tiny">Últimas 8 semanas</small></div>' +
          segmented([{ value: 'volume', label: 'Volumen' }, { value: 'workouts', label: 'Entrenos' }], state.statsWeeklyMetric, 'stats-weekly-metric', 'metric') + '</div>' +
          '<div class="chart-wrap"><canvas id="weekly-chart"></canvas></div>' +
        '</section>' +

        '<section class="card pad">' +
          '<div class="row-between mb-12"><div><h2 class="card-title">Músculos trabajados</h2><small class="muted tiny">Últimos 30 días' + (muscleTotal ? ' · ' + muscleTotal + ' series' : '') + '</small></div></div>' +
          muscleHtml +
        '</section>' +

        '<section class="card pad">' +
          '<div class="mb-12"><h2 class="card-title">Progresión por ejercicio</h2><small class="muted tiny">Evolución sesión a sesión</small></div>' +
          exProgressHtml +
        '</section>' +

        '<section class="card pad">' +
          '<div class="mb-12"><h2 class="card-title">Tus récords</h2><small class="muted tiny">Mejores marcas por ejercicio</small></div>' +
          recordsHtml +
        '</section>' +

        '<section class="card pad">' +
          '<div class="mb-4"><h2 class="card-title">Peso corporal</h2><small class="muted tiny">Evolución de tu balanza</small></div>' +
          bwHtml +
        '</section>' +
      '</main>' +
    '</div>';
  }

  // ---------- Dibujo de gráficas ----------
  function drawCharts() {
    const C = window.ForgeCharts;
    if (!C) return;
    const weekly = document.getElementById('weekly-chart');
    if (weekly) {
      const metric = state.statsWeeklyMetric;
      C.bars(weekly, weeklyBuckets(8, metric), {
        color: ACCENT, height: 200,
        emptyText: 'Termina entrenamientos para ver tu progreso semanal',
        formatValue: v => metric === 'volume' ? compactNum(v) : String(v)
      });
    }
    const statsEx = document.getElementById('stats-ex-chart');
    if (statsEx) {
      const metric = state.statsExerciseMetric;
      const id = state.statsExerciseId;
      const h = id ? exerciseHistory(id) : { sessions: [] };
      C.line(statsEx, exercisePoints(h.sessions, metric), {
        color: ACCENT, height: 210,
        emptyText: metric === 'e1rm' ? 'Registra peso en este ejercicio para ver tu 1RM estimado' : 'Registra peso en este ejercicio para ver tu progresión'
      });
    }
    const bwChart = document.getElementById('bw-chart');
    if (bwChart) {
      const entries = data.bodyweight.slice().sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
      const pts = entries.slice(-40).map(b => ({ label: fmtDayShort(isoToTs(b.date)), y: round(toDisp(b.weight), 1) }));
      C.line(bwChart, pts, { color: '#5CA8FF', height: 190, emptyText: 'Registra tu peso corporal para ver la evolución' });
    }
    const modalChart = document.getElementById('modal-ex-chart');
    if (modalChart && state.modal && state.modal.type === 'exercise') {
      const metric = state.exChartMetric;
      const h = exerciseHistory(state.modal.exerciseId);
      C.line(modalChart, exercisePoints(h.sessions, metric), {
        color: ACCENT, height: 190,
        emptyText: metric === 'e1rm' ? 'Aún no hay 1RM estimado: registra peso en este ejercicio' : 'Aún no hay peso registrado en este ejercicio'
      });
    }
  }
  // ---------- Ajustes ----------
  function fmtRest(sec) {
    if (sec < 60) return sec + ' s';
    const m = Math.floor(sec / 60), r = sec % 60;
    return r ? m + ' min ' + r + ' s' : m + ' min';
  }
  function isStandalone() {
    return window.navigator.standalone === true || !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches);
  }
  function localHostName() {
    const h = window.location.hostname;
    return window.location.protocol === 'file:' || h === 'localhost' || h === '127.0.0.1' || h === '' || /^192\.168\./.test(h) || /^10\./.test(h);
  }
  function toggleRow(label, desc, key, on) {
    return '<div class="set-row-item"><div><strong>' + esc(label) + '</strong><small>' + esc(desc) + '</small></div>' +
      '<button class="toggle ' + (on ? 'on' : '') + '" data-action="toggle-setting" data-key="' + key + '" role="switch" aria-checked="' + (!!on) + '" aria-label="' + esc(label) + '"><span></span></button></div>';
  }
  function menuRow(act, ic, label, sub, danger) {
    return '<button class="menu-row ' + (danger ? 'danger' : '') + '" data-action="' + act + '"><span class="mr-ic">' + icon(ic, 18) + '</span><span class="mr-main"><strong>' + esc(label) + '</strong>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span>' + icon('right', 18) + '</button>';
  }
  function renderSettings() {
    const st = data.settings;
    const installed = isStandalone();
    const restOpts = [30, 45, 60, 90, 120, 180, 300];
    if (restOpts.indexOf(st.restSeconds) === -1) restOpts.push(st.restSeconds);
    restOpts.sort((a, b) => a - b);
    return '<div class="screen">' +
      '<header class="top-bar sub-bar"><button class="icon-btn" data-action="screen-back" aria-label="Volver">' + icon('back', 22) + '</button><div class="sub-title">Ajustes</div><span class="w-40"></span></header>' +
      '<main class="content">' +
        '<div class="group-label">Perfil</div>' +
        '<div class="card pad">' +
          '<label class="field-label" for="profile-name-input">Tu nombre</label>' +
          '<input class="text-input" id="profile-name-input" type="text" maxlength="30" placeholder="Ej. Kai" value="' + esc(st.name) + '" autocomplete="off">' +
          '<p class="muted tiny mt-6">Solo se usa para saludarte en Inicio.</p>' +
        '</div>' +

        '<div class="group-label">Unidades</div>' +
        '<div class="card set-card">' +
          '<div class="set-row-item"><div><strong>Unidad de peso</strong><small>Convierte pesos, récords y volumen automáticamente.</small></div>' +
          segmented([{ value: 'kg', label: 'kg' }, { value: 'lb', label: 'lb' }], st.unit, 'set-unit', 'unit') + '</div>' +
        '</div>' +

        '<div class="group-label">Entrenamiento</div>' +
        '<div class="card set-card">' +
          toggleRow('Descanso automático', 'Inicia el temporizador al completar cada serie.', 'autoRest', st.autoRest) +
          '<div class="set-block"><strong>Descanso entre series</strong><div class="chips wrap mt-8">' +
            restOpts.map(sec => '<button class="chip ' + (st.restSeconds === sec ? 'active' : '') + '" data-action="set-rest" data-sec="' + sec + '">' + fmtRest(sec) + '</button>').join('') +
          '</div></div>' +
          toggleRow('Sonido al terminar', 'Campanita cuando acaba el descanso.', 'sound', st.sound) +
        '</div>' +

        '<div class="group-label">Biblioteca</div>' +
        '<div class="card menu-card">' + menuRow('goto-exercises', 'book', 'Explorar ejercicios', allExercises().length + ' ejercicios · crea los tuyos') + '</div>' +

        '<div class="group-label">Instalar en iPhone</div>' +
        '<div class="card pad install-card">' +
          '<div class="install-head"><span class="qt-ic accent">' + icon('share', 19) + '</span><div><strong>' + (installed ? 'Forge está instalada' : 'Gratis y para siempre') + '</strong><small>' + (installed ? 'La estás usando como app desde tu pantalla de inicio.' : 'Desde Safari con «Añadir a pantalla de inicio». Sin firmas, sin caducidad y sin pagar.') + '</small></div></div>' +
          '<button class="btn btn-outline btn-block btn-sm mt-12" data-action="open-install-guide">' + icon('info', 16) + ' Ver guía de instalación</button>' +
        '</div>' +

        '<div class="group-label">Datos</div>' +
        '<div class="card menu-card">' +
          menuRow('export-backup', 'download', 'Exportar respaldo', 'Descarga un archivo .json con todo') +
          menuRow('trigger-import', 'upload', 'Importar respaldo', 'Restaura tus datos desde un archivo') +
          menuRow('load-sample', 'chartUp', 'Cargar datos de ejemplo', '8 semanas de entrenos para probar las gráficas') +
          menuRow('reset-all', 'trash', 'Borrar todos los datos', 'Empieza de cero (no se puede deshacer)', true) +
        '</div>' +
        '<input type="file" id="import-file" accept=".json,application/json" hidden>' +

        '<div class="about">' +
          brandMark(42) +
          '<strong>Forge 1.0.0</strong>' +
          '<span class="pill accent">Edición Fundador</span>' +
          '<p>Todas las funciones están desbloqueadas para siempre. Sin cuentas, sin suscripciones y sin anuncios. Tus datos viven solo en este dispositivo.</p>' +
        '</div>' +
      '</main>' +
    '</div>';
  }
  function setUnit(u) { data.settings.unit = u === 'lb' ? 'lb' : 'kg'; saveData(true); render(); }
  function toggleSetting(key) {
    if (key !== 'autoRest' && key !== 'sound') return;
    data.settings[key] = !data.settings[key];
    saveData(true);
    render();
  }
  function setRest(sec) {
    sec = Number(sec);
    if (!isFinite(sec)) return;
    data.settings.restSeconds = clamp(Math.round(sec), 5, 600);
    saveData(true);
    render();
  }

  // ---------- Ejercicio personalizado ----------
  function openCustomExercise() {
    state.modal = { type: 'custom-exercise' };
    render();
    setTimeout(() => { const el = $('#custom-name'); if (el) el.focus(); }, 80);
  }
  function submitCustomExercise() {
    const nameEl = $('#custom-name'), muscleEl = $('#custom-muscle'), equipEl = $('#custom-equipment');
    if (!nameEl) return;
    const name = nameEl.value.trim().replace(/\s+/g, ' ');
    if (name.length < 2) { toast('Escribe un nombre para el ejercicio'); nameEl.focus(); return; }
    const muscle = MUSCLE_MAP[muscleEl.value] ? muscleEl.value : 'fullbody';
    const equipment = EQUIPMENT.indexOf(equipEl.value) !== -1 ? equipEl.value : 'Otro';
    const ex = { id: 'custom-' + uid('e'), name: name.slice(0, 50), muscle: muscle, equipment: equipment, custom: true };
    data.customExercises.push(ex);
    rebuildIndex();
    saveData(true);
    state.modal = state.picker ? { type: 'picker' } : null;
    render();
    updatePickerList();
    toast('Ejercicio creado');
  }

  // ---------- Rutinas: acciones ----------
  function openNewRoutine() {
    state.screen = { name: 'routine-edit', isNew: true, draft: { id: uid('r'), name: '', exercises: [] } };
    state.modal = null;
    render();
  }
  function openEditRoutine(id) {
    const r = data.routines.find(x => x.id === id);
    if (!r) return;
    state.screen = { name: 'routine-edit', isNew: false, draft: { id: r.id, name: r.name, exercises: r.exercises.map(re => ({ id: uid('re'), exerciseId: re.exerciseId, sets: re.sets, reps: re.reps })) } };
    state.modal = null;
    render();
  }
  function cancelRoutineEditor() { state.screen = null; state.modal = null; render(); }
  function routineRemoveEx(reId) {
    const s = state.screen;
    if (!s || s.name !== 'routine-edit') return;
    s.draft.exercises = s.draft.exercises.filter(re => re.id !== reId);
    render();
  }
  function saveRoutine() {
    const s = state.screen;
    if (!s || s.name !== 'routine-edit') return;
    const nameEl = document.querySelector('[data-r-name]');
    if (nameEl) s.draft.name = nameEl.value;
    $$('.re-card').forEach(card => {
      const re = s.draft.exercises.find(x => x.id === card.dataset.reId);
      if (!re) return;
      const se = card.querySelector('[data-re-field="sets"]'), rp = card.querySelector('[data-re-field="reps"]');
      const sv = parseInt(se && se.value, 10), rv = parseInt(rp && rp.value, 10);
      if (!isNaN(sv)) re.sets = clamp(sv, 1, 20);
      if (!isNaN(rv)) re.reps = clamp(rv, 1, 100);
    });
    const name = (s.draft.name || '').trim().replace(/\s+/g, ' ');
    if (!name) { toast('Ponle un nombre a la rutina'); const el = document.getElementById('routine-name'); if (el) el.focus(); return; }
    if (!s.draft.exercises.length) { toast('Añade al menos un ejercicio'); return; }
    const idx = data.routines.findIndex(r => r.id === s.draft.id);
    const clean = {
      id: s.draft.id, name: name.slice(0, 40),
      createdAt: idx >= 0 ? (data.routines[idx].createdAt || Date.now()) : Date.now(),
      exercises: s.draft.exercises.map(re => ({ exerciseId: re.exerciseId, sets: clamp(parseInt(re.sets, 10) || 3, 1, 20), reps: clamp(parseInt(re.reps, 10) || 10, 1, 100) }))
    };
    if (idx >= 0) data.routines[idx] = clean; else data.routines.push(clean);
    state.screen = null; state.modal = null; state.tab = 'routines';
    saveData(true);
    render();
    toast('Rutina guardada');
  }
  function requestDeleteRoutine(id) {
    const r = data.routines.find(x => x.id === id);
    if (!r) return;
    state.modal = {
      type: 'confirm', title: 'Eliminar rutina',
      message: 'Se eliminará la rutina «' + r.name + '». Los entrenamientos que ya hiciste con ella se conservan en tu historial.',
      confirmLabel: 'Eliminar', danger: true,
      action: () => {
        data.routines = data.routines.filter(x => x.id !== id);
        state.modal = null;
        saveData(true);
        render();
        toast('Rutina eliminada');
      }
    };
    render();
  }

  // ---------- Peso corporal ----------
  function openBodyweightModal() { state.modal = { type: 'bodyweight' }; render(); }
  function submitBodyweight() {
    const wEl = $('#bw-weight'), dEl = $('#bw-date');
    if (!wEl) return;
    const v = parseNum(wEl.value);
    if (v == null || !(v > 0) || v > 1500) { toast('Ingresa un peso válido'); wEl.focus(); return; }
    const date = dEl && /^\d{4}-\d{2}-\d{2}$/.test(dEl.value) ? dEl.value : todayIso();
    const kg = round(fromDisp(v), 4);
    const idx = data.bodyweight.findIndex(b => b.date === date);
    if (idx >= 0) data.bodyweight[idx] = { id: data.bodyweight[idx].id, date: date, weight: kg };
    else data.bodyweight.push({ id: uid('bw'), date: date, weight: kg });
    saveData(true);
    state.modal = null;
    render();
    toast('Peso corporal guardado');
  }
  function deleteBodyweight(id) {
    data.bodyweight = data.bodyweight.filter(b => b.id !== id);
    saveData(true);
    if (state.modal && state.modal.type === 'bodyweight') state.modal = { type: 'bodyweight' };
    render();
    toast('Registro eliminado');
  }

  // ---------- Estadísticas: acciones ----------
  function setStatsWeeklyMetric(m) { state.statsWeeklyMetric = m === 'workouts' ? 'workouts' : 'volume'; render(); }
  function setStatsExerciseMetric(m) { state.statsExerciseMetric = m === 'maxWeight' ? 'maxWeight' : 'e1rm'; render(); }
  function setExChartMetric(m) { state.exChartMetric = m === 'maxWeight' ? 'maxWeight' : 'e1rm'; render(); }

  // ---------- Respaldos y datos ----------
  function exportBackup() {
    try {
      const payload = JSON.stringify({ app: 'forge', version: 1, exportedAt: new Date().toISOString(), data: data }, null, 2);
      const blob = new Blob([payload], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'forge-respaldo-' + dayKey(Date.now()) + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      toast('Respaldo exportado');
    } catch (e) { toast('No se pudo exportar el respaldo'); }
  }
  function handleImportFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      let parsed;
      try { parsed = JSON.parse(String(reader.result)); } catch (e) { toast('El archivo no es un respaldo válido'); return; }
      const rawData = parsed && parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
      if (!rawData || typeof rawData !== 'object' || (!Array.isArray(rawData.workouts) && !Array.isArray(rawData.routines))) { toast('El archivo no parece un respaldo de Forge'); return; }
      const candidate = normalizeData(rawData);
      candidate.activeWorkout = null;
      state.modal = {
        type: 'confirm', title: 'Importar respaldo',
        message: 'Se reemplazarán tus datos actuales por ' + candidate.workouts.length + ' entrenamientos, ' + candidate.routines.length + ' rutinas y ' + candidate.bodyweight.length + ' registros de peso corporal.',
        confirmLabel: 'Importar', danger: true,
        action: () => {
          data = candidate;
          rebuildIndex();
          saveData(true);
          const n = new Date();
          state.activeOpen = false; state.screen = null; state.modal = null; state.picker = null;
          state.rest = { endAt: 0, duration: 0, notified: true };
          state.tab = 'home'; state.statsExerciseId = null; state.historyDateFilter = null;
          state.historyMonth = new Date(n.getFullYear(), n.getMonth(), 1).getTime();
          render();
          toast('Respaldo importado');
        }
      };
      render();
    };
    reader.onerror = () => toast('No se pudo leer el archivo');
    reader.readAsText(file);
  }
  function requestLoadSample() {
    state.modal = {
      type: 'confirm', title: 'Cargar datos de ejemplo',
      message: 'Se añadirán alrededor de 24 entrenamientos de ejemplo de las últimas 8 semanas (Empuje, Tirón y Pierna) con progresión de pesos, más registros semanales de peso corporal, para que veas tus estadísticas y gráficas con datos reales. Tus rutinas y registros actuales se conservan.',
      confirmLabel: 'Cargar ejemplos', danger: false,
      action: () => { loadSampleData(); state.screen = null; state.tab = 'stats'; state.modal = null; saveData(true); render(); toast('Datos de ejemplo cargados'); }
    };
    render();
  }
  function loadSampleData() {
    const defaults = defaultRoutines();
    const tpls = [
      { routineId: 'routine-push', dayOffset: 0, base: { 'barbell-bench-press': 70, 'incline-dumbbell-press': 24, 'seated-dumbbell-shoulder-press': 18, 'dumbbell-lateral-raise': 8, 'triceps-pushdown': 25 } },
      { routineId: 'routine-pull', dayOffset: 2, base: { 'deadlift': 100, 'lat-pulldown': 55, 'seated-cable-row': 50, 'face-pull': 20, 'barbell-curl': 30 } },
      { routineId: 'routine-legs', dayOffset: 4, base: { 'back-squat': 90, 'romanian-deadlift': 70, 'leg-press': 140, 'leg-extension': 50, 'standing-calf-raise': 60 } }
    ];
    const thisWeek = startOfWeek(new Date());
    const created = [];
    const existingIds = {};
    data.workouts.forEach(w => { existingIds[w.id] = true; });
    for (let week = 7; week >= 0; week--) {
      const wStart = thisWeek.getTime() - week * 7 * 86400000;
      const progress = 7 - week;
      tpls.forEach((tpl, ti) => {
        const r = data.routines.find(x => x.id === tpl.routineId) || defaults.find(x => x.id === tpl.routineId);
        if (!r) return;
        const day = new Date(wStart + tpl.dayOffset * 86400000);
        day.setHours(18, 10 + ti * 7, 0, 0);
        const startedAt = day.getTime();
        if (startedAt > Date.now() - 3600000) return;
        const exercises = r.exercises.map((re, ei) => {
          const base = tpl.base[re.exerciseId] != null ? tpl.base[re.exerciseId] : 20;
          const inc = (re.sets >= 4 ? 2.5 : 1.25) * (ei === 0 ? 1 : 0.5);
          const weight = round(Math.round((base + progress * inc) * 2) / 2, 1);
          const sets = [];
          for (let si = 0; si < re.sets; si++) {
            const reps = Math.max(1, re.reps - (si === re.sets - 1 && re.sets >= 4 ? 1 : 0));
            sets.push({ weight: weight, reps: reps, done: true, type: 'normal' });
          }
          return { exerciseId: re.exerciseId, notes: '', sets: sets };
        });
        const durationMin = 52 + ((week * 7 + ti * 11) % 16);
        const id = uid('w') + ti + week;
        if (existingIds[id]) return;
        created.push({ id: id, name: r.name, routineId: r.id, startedAt: startedAt, finishedAt: startedAt + durationMin * 60000, exercises: exercises });
      });
    }
    created.forEach(w => data.workouts.push(w));
    data.workouts.sort((a, b) => b.startedAt - a.startedAt);
    // Peso corporal semanal (lunes de cada semana, sin fechas futuras)
    const existingDates = {};
    data.bodyweight.forEach(b => { existingDates[b.date] = true; });
    for (let week = 7; week >= 0; week--) {
      const ts = thisWeek.getTime() - week * 7 * 86400000 + 8 * 3600000;
      if (ts > Date.now()) continue;
      const key = dayKey(ts);
      if (existingDates[key]) continue;
      existingDates[key] = true;
      const weight = round(80.6 - (7 - week) * 0.35, 1);
      data.bodyweight.push({ id: uid('bw'), date: key, weight: weight });
    }
  }
  function requestResetAll() {
    state.modal = {
      type: 'confirm', title: 'Borrar todos los datos',
      message: 'Se eliminarán tus entrenamientos, rutinas, ejercicios personalizados, registros de peso corporal y ajustes. Esta acción no se puede deshacer.',
      confirmLabel: 'Borrar todo', danger: true,
      action: () => {
        data = defaultData();
        rebuildIndex();
        saveData(true);
        const n = new Date();
        state.activeOpen = false; state.screen = null; state.modal = null; state.picker = null; state.tab = 'home';
        state.rest = { endAt: 0, duration: 0, notified: true };
        state.historyMonth = new Date(n.getFullYear(), n.getMonth(), 1).getTime();
        state.historyDateFilter = null; state.statsExerciseId = null;
        render();
        toast('Datos borrados');
      }
    };
    render();
  }
  // ---------- Contenido de modales ----------
  function sheetHeader(title, sub, closeAction) {
    return '<div class="sheet-head"><div><h2>' + esc(title) + '</h2>' + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</div>' +
      '<button class="icon-btn subtle" type="button" data-action="' + (closeAction || 'close-modal') + '" aria-label="Cerrar">' + icon('x', 22) + '</button></div>';
  }
  function prLabel(pr) {
    const dv = toDisp(pr.value - pr.prev);
    const sign = dv >= 0 ? '+' : '';
    if (pr.type === 'weight') return 'Peso máximo: ' + fmtWeight(pr.value, true, 1) + ' <em>(' + sign + fmtNum(dv, 1) + ' ' + unit() + ')</em>';
    if (pr.type === 'e1rm') return '1RM estimado: ' + fmtWeight(pr.value, true, 1) + ' <em>(' + sign + fmtNum(dv, 1) + ' ' + unit() + ')</em>';
    if (pr.type === 'volume') return 'Mejor volumen: ' + fmtVolume(pr.value, true, 0) + ' <em>(' + sign + fmtVolume(pr.value - pr.prev, false, 0) + ' ' + unit() + ')</em>';
    return 'Más reps en una serie: ' + pr.value + ' <em>(' + sign + (pr.value - pr.prev) + ')</em>';
  }
  function setTypeLabel(t) {
    return t === 'warmup' ? 'Calentamiento' : t === 'failure' ? 'Al fallo' : t === 'drop' ? 'Drop set' : 'Normal';
  }
  function modalContent(m) {
    if (m.type === 'picker') {
      const p = state.picker || { query: '', muscle: 'all', context: 'workout' };
      return {
        cls: 'sheet-full picker-sheet',
        html: '<div class="sheet-head"><div><h2>Añadir ejercicio</h2><small>Elige uno para ' + (p.context === 'routine' ? 'la rutina' : 'esta sesión') + '</small></div>' +
          '<button class="icon-btn subtle" type="button" data-action="close-picker" aria-label="Cerrar">' + icon('x', 22) + '</button></div>' +
          '<div class="picker-tools"><div class="search-wrap">' + icon('search', 18) + '<input class="text-input search-input" id="picker-search" data-picker-search type="search" placeholder="Buscar ejercicio…" value="' + esc(p.query || '') + '" autocomplete="off" autocorrect="off" spellcheck="false"></div>' +
          '<button class="btn btn-ghost btn-sm" type="button" data-action="open-custom-exercise">' + icon('plus', 16) + ' Crear</button></div>' +
          '<div class="chips-scroll">' + muscleChips(p.muscle || 'all', 'picker-muscle') + '</div>' +
          '<div class="picker-list" id="picker-list">' + pickerListHtml() + '</div>'
      };
    }
    if (m.type === 'confirm') {
      return {
        cls: 'sheet-small',
        html: '<div class="pad-modal"><h2 class="confirm-title">' + esc(m.title) + '</h2><p class="confirm-msg">' + esc(m.message) + '</p>' +
          '<div class="btn-row"><button class="btn btn-outline" type="button" data-action="close-modal">Cancelar</button>' +
          '<button class="btn ' + (m.danger ? 'btn-danger' : 'btn-primary') + '" type="button" data-action="confirm-yes">' + esc(m.confirmLabel || 'Confirmar') + '</button></div></div>'
      };
    }
    if (m.type === 'input') {
      const field = m.multiline
        ? '<textarea class="text-input textarea-input" id="modal-input" rows="3" maxlength="' + (m.maxlength || 300) + '" placeholder="' + esc(m.placeholder || '') + '">' + esc(m.value || '') + '</textarea>'
        : '<input class="text-input" id="modal-input" type="text" maxlength="' + (m.maxlength || 60) + '" placeholder="' + esc(m.placeholder || '') + '" value="' + esc(m.value || '') + '" autocomplete="off">';
      return {
        cls: 'sheet-small',
        html: '<form id="modal-form" data-form="input" novalidate>' + sheetHeader(m.title, m.subtitle || '', 'close-modal') +
          '<div class="pad-x">' + (m.label ? '<label class="field-label" for="modal-input">' + esc(m.label) + '</label>' : '') + field + '</div>' +
          '<div class="btn-row pad-x mt-16"><button class="btn btn-outline" type="button" data-action="close-modal">Cancelar</button><button class="btn btn-primary" type="submit">' + esc(m.confirmLabel || 'Guardar') + '</button></div></form>'
      };
    }
    if (m.type === 'summary') {
      const w = data.workouts.find(x => x.id === m.workoutId);
      if (!w) return null;
      const prs = m.prs || [];
      return {
        cls: 'sheet-scroll',
        html: '<div class="summary-hero"><div class="summary-check">' + icon('check', 30) + '</div><h2>¡Entrenamiento completado!</h2>' +
          '<p>' + esc(w.name) + ' · ' + esc(fmtDateMed(w.startedAt)) + ', ' + fmtTime(w.startedAt) + '</p></div>' +
          '<div class="summary-stats"><div><small>Duración</small><strong>' + esc(fmtDurationLong(workoutDuration(w))) + '</strong></div>' +
          '<div><small>Volumen</small><strong>' + fmtVolume(workoutVolumeKg(w), true, 0) + '</strong></div>' +
          '<div><small>Series</small><strong>' + workoutSetsCount(w) + '</strong></div></div>' +
          (prs.length
            ? '<div class="pr-box"><div class="pr-title">' + icon('trophy', 16) + ' Nuevos récords</div>' + prs.map(pr =>
                '<div class="pr-row"><strong>' + esc(getExercise(pr.exerciseId).name) + '</strong><span>' + prLabel(pr) + '</span></div>').join('') + '</div>'
            : '<p class="muted small-text center">¡Buen trabajo! Sigue así para romper tus récords.</p>') +
          '<div class="pad-x mt-16"><button class="btn btn-primary btn-block btn-lg" type="button" data-action="close-modal">Hecho</button></div>'
      };
    }
    if (m.type === 'workout-menu') {
      const w = data.activeWorkout;
      if (!w) return null;
      return {
        cls: 'sheet-small',
        html: sheetHeader(w.name, 'Entrenamiento en curso') +
          '<div class="menu-card">' +
            menuRow('rename-workout', 'edit', 'Cambiar nombre', 'Ponle un nombre a esta sesión') +
            menuRow('discard-workout', 'trash', 'Descartar entrenamiento', 'Se pierde todo lo registrado', true) +
          '</div>'
      };
    }
    if (m.type === 'exercise-menu') {
      const w = data.activeWorkout;
      const ex = w && w.exercises.find(e => e.eid === m.eid);
      if (!ex) return null;
      const name = getExercise(ex.exerciseId).name;
      return {
        cls: 'sheet-small',
        html: sheetHeader(name, 'Opciones del ejercicio') +
          '<div class="menu-card">' +
            menuRow('ex-note', 'note', ex.notes ? 'Editar nota' : 'Añadir nota', 'Indicaciones para esta serie de ejercicios') +
            menuRow('ex-history', 'chartUp', 'Historial y récords', 'Progresión y mejores marcas') +
            menuRow('ex-remove', 'trash', 'Eliminar ejercicio', 'Quitar de este entrenamiento', true) +
          '</div>'
      };
    }
    if (m.type === 'set-menu') {
      const w = data.activeWorkout;
      const ex = w && w.exercises.find(e => e.eid === m.eid);
      const s = ex && ex.sets[m.idx];
      if (!s) return null;
      const opts = [
        { t: 'normal', name: 'Normal', desc: 'Serie de trabajo' },
        { t: 'warmup', name: 'Calentamiento (W)', desc: 'No suma a volumen ni récords' },
        { t: 'failure', name: 'Al fallo (F)', desc: 'Repeticiones hasta el fallo' },
        { t: 'drop', name: 'Drop set (D)', desc: 'Serie descendente' }
      ];
      return {
        cls: 'sheet-small',
        html: sheetHeader('Serie ' + (m.idx + 1), 'Tipo de serie actual: ' + setTypeLabel(s.type || 'normal')) +
          '<div class="menu-card">' + opts.map(o =>
            '<button class="menu-row" type="button" data-action="set-type" data-type="' + o.t + '"><span class="mr-ic">' + icon(o.t === s.type ? 'check' : (o.t === 'warmup' ? 'flame' : o.t === 'failure' ? 'trophy' : o.t === 'drop' ? 'chart' : 'dumbbell'), 18) + '</span>' +
            '<span class="mr-main"><strong>' + o.name + '</strong><small>' + o.desc + '</small></span></button>').join('') +
          '</div><div class="menu-card">' + menuRow('set-remove', 'trash', 'Eliminar serie', 'Quitar la serie ' + (m.idx + 1), true) + '</div>'
      };
    }
    if (m.type === 'routine') {
      const r = data.routines.find(x => x.id === m.routineId);
      if (!r) return null;
      const meta = routineMeta(r);
      const tags = meta.muscles.map(x => '<span class="tag" style="color:' + x.color + ';background:' + hexToRgba(x.color, 0.12) + '">' + esc(x.name) + '</span>').join('');
      return {
        cls: '',
        html: sheetHeader(r.name, r.exercises.length + ' ejercicios · ' + meta.totalSets + ' series') +
          '<div class="sheet-body">' +
            (tags ? '<div class="chips mb-12">' + tags + '</div>' : '') +
            '<div class="detail-list">' + r.exercises.map((re, i) => {
              const ex = getExercise(re.exerciseId); const mu = getMuscle(ex.muscle);
              return '<div class="detail-row"><span class="detail-num">' + (i + 1) + '</span><span class="dr-main"><strong>' + esc(ex.name) + '</strong><small><i class="muscle-dot sm" style="background:' + mu.color + '"></i>' + esc(mu.name) + ' · ' + esc(ex.equipment) + '</small></span><span class="detail-target">' + re.sets + ' × ' + re.reps + '</span></div>';
            }).join('') + '</div>' +
          '</div>' +
          '<div class="sheet-footer"><button class="btn btn-primary btn-block btn-lg" type="button" data-action="start-routine-modal" data-id="' + esc(r.id) + '">' + icon('play', 18) + ' Empezar rutina</button>' +
            '<div class="btn-row mt-8"><button class="btn btn-outline" type="button" data-action="edit-routine" data-id="' + esc(r.id) + '">' + icon('edit', 16) + ' Editar</button>' +
            '<button class="btn btn-ghost danger" type="button" data-action="delete-routine" data-id="' + esc(r.id) + '">' + icon('trash', 16) + ' Eliminar</button></div></div>'
      };
    }
    if (m.type === 'workout') {
      const w = data.workouts.find(x => x.id === m.workoutId);
      if (!w) return null;
      const exHtml = w.exercises.map(ex0 => {
        const ex = getExercise(ex0.exerciseId); const mu = getMuscle(ex.muscle);
        const setsHtml = (ex0.sets || []).map((s, i) => {
          const mark = s.type === 'warmup' ? 'W' : s.type === 'failure' ? 'F' : s.type === 'drop' ? 'D' : '';
          const showKg = (Number(s.weight) || 0) === 0;
          return '<div class="hist-set ' + (s.type && s.type !== 'normal' ? 't-' + s.type : '') + '"><span class="hs-num">' + (mark ? '<i>' + mark + '</i>' : '') + (i + 1) + '</span><span class="hs-main">' + (showKg ? 'Peso corporal' : fmtWeight(s.weight, true, 1)) + ' × ' + s.reps + (s.type && s.type !== 'normal' ? ' · ' + setTypeLabel(s.type) : '') + '</span></div>';
        }).join('');
        return '<div class="hist-ex"><div class="hist-ex-head"><span class="muscle-dot" style="background:' + mu.color + '"></span><div><strong>' + esc(ex.name) + '</strong><small>' + esc(mu.name) + ' · ' + esc(ex.equipment) + '</small></div></div>' +
          (ex0.notes ? '<div class="ex-note">' + icon('note', 13) + '<span>' + esc(ex0.notes) + '</span></div>' : '') +
          '<div class="hist-sets">' + setsHtml + '</div></div>';
      }).join('');
      return {
        cls: '',
        html: sheetHeader(w.name, fmtDateLong(w.startedAt) + ' · ' + fmtTime(w.startedAt)) +
          '<div class="sheet-body">' +
            '<div class="summary-stats compact"><div><small>Duración</small><strong>' + esc(fmtDurationLong(workoutDuration(w))) + '</strong></div>' +
            '<div><small>Volumen</small><strong>' + fmtVolume(workoutVolumeKg(w), true, 0) + '</strong></div>' +
            '<div><small>Series</small><strong>' + workoutSetsCount(w) + '</strong></div></div>' + exHtml +
          '</div>' +
          '<div class="sheet-footer"><button class="btn btn-primary btn-block" type="button" data-action="repeat-workout" data-id="' + esc(w.id) + '">' + icon('repeat', 18) + ' Repetir entrenamiento</button>' +
          '<button class="btn btn-ghost danger btn-block mt-8" type="button" data-action="delete-workout" data-id="' + esc(w.id) + '">' + icon('trash', 16) + ' Eliminar del historial</button></div>'
      };
    }
    if (m.type === 'exercise') {
      const ex = getExercise(m.exerciseId);
      const mu = getMuscle(ex.muscle);
      const h = exerciseHistory(ex.id);
      const metric = state.exChartMetric;
      const sessionsDesc = h.sessions.slice().reverse().slice(0, 10);
      return {
        cls: '',
        html: sheetHeader(ex.name, mu.name + ' · ' + ex.equipment + (ex.custom ? ' · Personalizado' : '')) +
          '<div class="sheet-body">' +
            recordCardsHtml(h.records) +
            '<div class="row-between mt-16 mb-8"><div><strong class="section-mini">Progresión</strong><br><small class="muted tiny">Evolución por sesión</small></div>' +
            segmented([{ value: 'e1rm', label: '1RM est.' }, { value: 'maxWeight', label: 'Peso máx.' }], metric, 'ex-chart-metric', 'metric') + '</div>' +
            '<div class="chart-wrap"><canvas id="modal-ex-chart"></canvas></div>' +
            (sessionsDesc.length
              ? '<div class="section-mini mt-16 mb-8">Últimas sesiones</div><div class="session-list">' + sessionsDesc.map(s =>
                  '<div class="session-row"><div class="sr-top"><strong>' + esc(fmtDateMed(s.ts)) + '</strong><small>' + esc(s.workoutName) + '</small></div>' +
                  '<div class="sr-sets">' + s.sets.map(st => fmtWeight(st.weight, false, 1) + '×' + st.reps).join(' · ') + ' ' + unit() + '</div></div>').join('') + '</div>'
              : '<p class="muted small-text mt-12">Aún no hay registros para este ejercicio. Completa una serie para ver tu progreso aquí.</p>') +
          '</div>' +
          '<div class="sheet-footer"><button class="btn btn-outline btn-block" type="button" data-action="close-modal">Cerrar</button></div>'
      };
    }
    if (m.type === 'bodyweight') {
      const entries = data.bodyweight.slice().sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
      const rows = entries.length ? '<div class="list mt-12">' + entries.map(b =>
        '<div class="list-row static"><span class="lr-main"><strong>' + fmtWeight(b.weight, true, 1) + '</strong><small>' + esc(cap(fmtDateMed(isoToTs(b.date)))) + '</small></span>' +
        '<button class="icon-btn subtle danger" type="button" data-action="delete-bodyweight" data-id="' + esc(b.id) + '" aria-label="Eliminar registro">' + icon('trash', 17) + '</button></div>').join('') + '</div>'
        : '<p class="muted small-text mt-12">Aún no tienes registros. Añade el primero arriba.</p>';
      return {
        cls: '',
        html: sheetHeader('Peso corporal', 'Registra tu peso para seguir la evolución') +
          '<form id="modal-form" data-form="bodyweight" novalidate><div class="sheet-body">' +
          '<div class="form-row"><label class="mini-field grow"><span>Peso (' + unit() + ')</span><input class="text-input" id="bw-weight" type="text" inputmode="decimal" placeholder="Ej. ' + (unit() === 'kg' ? '80' : '176') + '" autocomplete="off"></label>' +
          '<label class="mini-field grow"><span>Fecha</span><input class="text-input" id="bw-date" type="date" value="' + todayIso() + '" max="' + todayIso() + '"></label></div>' +
          '<div class="section-mini mt-16 mb-4">Historial</div>' + rows +
          '</div><div class="sheet-footer"><button class="btn btn-primary btn-block" type="submit">' + icon('check', 18) + ' Guardar peso</button></div></form>'
      };
    }
    if (m.type === 'custom-exercise') {
      return {
        cls: '',
        html: '<form id="modal-form" data-form="custom" novalidate>' + sheetHeader('Nuevo ejercicio', 'Créalo con tu propio nombre y grupo muscular') +
          '<div class="sheet-body">' +
            '<label class="field-label" for="custom-name">Nombre</label><input class="text-input" id="custom-name" type="text" maxlength="50" placeholder="Ej. Press landmine a una mano" autocomplete="off">' +
            '<label class="field-label mt-12" for="custom-muscle">Grupo muscular</label><select class="text-input select-input" id="custom-muscle">' + MUSCLES.map(x => '<option value="' + x.id + '">' + esc(x.name) + '</option>').join('') + '</select>' +
            '<label class="field-label mt-12" for="custom-equipment">Equipamiento</label><select class="text-input select-input" id="custom-equipment">' + EQUIPMENT.map(x => '<option value="' + esc(x) + '">' + esc(x) + '</option>').join('') + '</select>' +
          '</div><div class="sheet-footer"><div class="btn-row"><button class="btn btn-outline" type="button" data-action="custom-cancel">Cancelar</button><button class="btn btn-primary" type="submit">Crear ejercicio</button></div></div></form>'
      };
    }
    if (m.type === 'install') {
      return {
        cls: '',
        html: sheetHeader('Instalar en iPhone', 'Gratis, sin firmas y para siempre') +
          '<div class="sheet-body"><p class="small-text muted">Forge es una app web instalable (PWA): no caduca a los 7 días como las apps firmadas con Apple ID gratis, no necesita PC para renovarse y funciona sin conexión.</p>' +
          '<ol class="steps">' +
            '<li><strong>Ten una dirección HTTPS.</strong> Si ya la estás viendo en una dirección que empieza por <code>https://</code> (GitHub Pages, Netlify Drop, Cloudflare Pages), salta al paso 2. Si la abres en local, publica la carpeta <code>forge</code> en un hosting gratuito; el README trae los pasos exactos.</li>' +
            '<li><strong>Abre la dirección en Safari</strong> desde tu iPhone. Debe ser Safari: no Chrome ni el navegador de Instagram.</li>' +
            '<li><strong>Toca el botón Compartir</strong> (el cuadro con la flecha hacia arriba en la barra inferior).</li>' +
            '<li><strong>Elige «Añadir a pantalla de inicio»</strong>, desliza hacia arriba si no aparece, y pulsa «Añadir».</li>' +
            '<li><strong>Abre Forge desde su ícono.</strong> Se verá a pantalla completa como una app nativa, sin barras del navegador, y funcionará sin conexión.</li>' +
          '</ol>' +
          '<div class="note-box"><strong>¿Y mis datos?</strong> Se guardan dentro de la app en tu iPhone. Usa «Exportar respaldo» en Ajustes para guardar una copia o pasarlos a otro dispositivo.</div>' +
          (localHostName() ? '<div class="note-box warn"><strong>Estás en una dirección local.</strong> Para instalarla en el iPhone primero publica la carpeta en un hosting HTTPS gratuito (pasos en el README).</div>' : '') +
          '</div><div class="sheet-footer"><button class="btn btn-primary btn-block" type="button" data-action="close-modal">Entendido</button></div>'
      };
    }
    return null;
  }
  // ---------- Toasts, cierre de modales y helpers de UI ----------
  let toastTimer = null;
  function toast(msg) {
    let root = document.getElementById('toast-root');
    if (!root) { root = document.createElement('div'); root.id = 'toast-root'; document.body.appendChild(root); }
    root.textContent = msg;
    root.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { root.classList.remove('show'); }, 2300);
  }
  function closeModal() {
    state.modal = null;
    state.picker = null;
    render();
  }
  function closePicker() {
    state.picker = null;
    state.modal = null;
    render();
  }
  function confirmYes() {
    const m = state.modal;
    if (!m || m.type !== 'confirm') return;
    const fn = m.action;
    state.modal = null;
    if (typeof fn === 'function') fn();
    render();
  }
  function gotoExercises() {
    state.libReturn = state.screen && state.screen.name === 'settings' ? 'settings' : 'home';
    state.screen = { name: 'exercises', query: '', muscle: 'all' };
    state.modal = null;
    render();
  }
  function screenBack() {
    if (!state.screen) return;
    if (state.screen.name === 'exercises' && state.libReturn === 'settings') state.screen = { name: 'settings' };
    else state.screen = null;
    state.modal = null;
    render();
  }
  function gotoLibSettings() {
    state.libReturn = 'settings';
    state.screen = { name: 'exercises', query: '', muscle: 'all' };
    state.modal = null;
    render();
  }
  function openRenameWorkoutModal() {
    const w = data.activeWorkout;
    if (!w) return;
    state.modal = {
      type: 'input', title: 'Nombre del entrenamiento', label: 'Nombre', value: w.name || '', placeholder: 'Ej. Empuje A',
      maxlength: 40, confirmLabel: 'Guardar',
      onSubmit: (val) => {
        const name = val.trim().replace(/\s+/g, ' ');
        if (!name) { toast('Escribe un nombre para el entrenamiento'); return; }
        w.name = name.slice(0, 40);
        state.modal = null;
        saveData(true);
        render();
      }
    };
    render();
  }
  function openNoteModal() {
    const m = state.modal;
    const w = data.activeWorkout;
    const ex = w && m && w.exercises.find(e => e.eid === m.eid);
    if (!ex) return;
    state.modal = {
      type: 'input', title: 'Nota del ejercicio', subtitle: getExercise(ex.exerciseId).name, label: 'Nota (opcional)',
      value: ex.notes || '', placeholder: 'Ej. Agarre medio, tempo 3-1-1, descanso 2 min…', multiline: true, maxlength: 240,
      confirmLabel: 'Guardar nota',
      onSubmit: (val) => {
        ex.notes = val.trim().replace(/\s+/g, ' ').slice(0, 240);
        state.modal = null;
        saveData(true);
        render();
      }
    };
    render();
  }
  function requestDeleteWorkout(id) {
    const w = data.workouts.find(x => x.id === id);
    if (!w) return;
    state.modal = {
      type: 'confirm', title: 'Eliminar del historial',
      message: 'Se eliminará «' + w.name + '» del ' + fmtDateMed(w.startedAt) + '. Esta acción no se puede deshacer.',
      confirmLabel: 'Eliminar', danger: true,
      action: () => {
        data.workouts = data.workouts.filter(x => x.id !== id);
        state.modal = null;
        saveData(true);
        render();
        toast('Entrenamiento eliminado');
      }
    };
    render();
  }
  function submitInputModal() {
    const m = state.modal;
    if (!m || m.type !== 'input') return;
    const el = document.getElementById('modal-input');
    const val = el ? el.value : '';
    if (typeof m.onSubmit === 'function') m.onSubmit(val);
  }

  // ---------- Tabla de acciones ----------
  const actions = {
    'goto-tab': el => { state.tab = el.dataset.tab || 'home'; state.screen = null; state.modal = null; render(); },
    'goto-exercises': () => gotoExercises(),
    'goto-lib-settings': () => gotoLibSettings(),
    'open-settings': () => { state.screen = { name: 'settings' }; state.modal = null; render(); },
    'screen-back': () => screenBack(),
    'start-empty-workout': () => { state.modal = null; startEmptyWorkout(); },
    'resume-workout': () => resumeWorkout(),
    'open-bodyweight': () => openBodyweightModal(),
    'open-routine': el => { state.modal = { type: 'routine', routineId: el.dataset.id }; render(); },
    'start-routine': el => { state.modal = null; startRoutine(el.dataset.id); },
    'start-routine-modal': el => { const id = el.dataset.id; state.modal = null; startRoutine(id); },
    'new-routine': () => { state.modal = null; openNewRoutine(); },
    'edit-routine': el => { const id = el.dataset.id; state.modal = null; openEditRoutine(id); },
    'delete-routine': el => requestDeleteRoutine(el.dataset.id),
    'routine-cancel': () => cancelRoutineEditor(),
    'routine-save': () => saveRoutine(),
    'routine-remove-ex': el => routineRemoveEx(el.dataset.reId),
    'open-picker': el => { state.modal = null; openPicker(el.dataset.context || 'workout'); },
    'close-picker': () => closePicker(),
    'picker-muscle': el => { if (state.picker) { state.picker.muscle = el.dataset.muscle || 'all'; render(); } },
    'picker-pick': el => pickExercise(el.dataset.exercise),
    'library-muscle': el => { if (state.screen && state.screen.name === 'exercises') { state.screen.muscle = el.dataset.muscle || 'all'; render(); } },
    'minimize-workout': () => minimizeWorkout(),
    'rename-workout': () => openRenameWorkoutModal(),
    'discard-workout': () => requestDiscardWorkout(),
    'open-workout-menu': () => { state.modal = { type: 'workout-menu' }; render(); },
    'finish-workout': () => finishWorkout(),
    'add-set': el => addSet(el.dataset.eid),
    'toggle-set': el => toggleSetDone(el.dataset.eid, Number(el.dataset.idx)),
    'open-set-menu': el => { state.modal = { type: 'set-menu', eid: el.dataset.eid, idx: Number(el.dataset.idx) }; render(); },
    'set-type': el => { const m = state.modal; if (m) setSetType(m.eid, m.idx, el.dataset.type); },
    'set-remove': () => { const m = state.modal; if (m) removeSet(m.eid, m.idx); },
    'open-exercise-menu': el => { state.modal = { type: 'exercise-menu', eid: el.dataset.eid }; render(); },
    'ex-note': () => openNoteModal(),
    'ex-history': () => {
      const m = state.modal; const w = data.activeWorkout;
      const ex = w && m && w.exercises.find(e => e.eid === m.eid);
      if (!ex) return;
      state.modal = { type: 'exercise', exerciseId: ex.exerciseId };
      render();
    },
    'ex-remove': () => { const m = state.modal; if (m) requestRemoveActiveExercise(m.eid); },
    'rest-minus': () => restMinus(),
    'rest-plus': () => restPlus(),
    'rest-skip': () => restSkip(),
    'cal-prev': () => setCalMonth(-1),
    'cal-next': () => setCalMonth(1),
    'cal-day': el => { const d = el.dataset.date; state.historyDateFilter = state.historyDateFilter === d ? null : d; render(); },
    'clear-history-filter': () => { state.historyDateFilter = null; render(); },
    'open-workout': el => { state.modal = { type: 'workout', workoutId: el.dataset.id }; render(); },
    'repeat-workout': el => { const id = el.dataset.id; state.modal = null; repeatWorkout(id); },
    'delete-workout': el => requestDeleteWorkout(el.dataset.id),
    'open-exercise-detail': el => { state.modal = { type: 'exercise', exerciseId: el.dataset.exercise }; render(); },
    'ex-chart-metric': el => { const metric = el.dataset.metric; state.exChartMetric = metric === 'maxWeight' ? 'maxWeight' : 'e1rm'; render(); },
    'stats-weekly-metric': el => { const metric = el.dataset.metric; state.statsWeeklyMetric = metric === 'workouts' ? 'workouts' : 'volume'; render(); },
    'stats-ex-metric': el => { const metric = el.dataset.metric; state.statsExerciseMetric = metric === 'maxWeight' ? 'maxWeight' : 'e1rm'; render(); },
    'set-unit': el => setUnit(el.dataset.unit),
    'toggle-setting': el => toggleSetting(el.dataset.key),
    'set-rest': el => setRest(el.dataset.sec),
    'open-install-guide': () => { state.modal = { type: 'install' }; render(); },
    'open-custom-exercise': () => openCustomExercise(),
    'custom-cancel': () => { state.modal = state.picker ? { type: 'picker' } : null; render(); },
    'export-backup': () => exportBackup(),
    'trigger-import': () => { const inp = document.getElementById('import-file'); if (inp) inp.click(); },
    'load-sample': () => requestLoadSample(),
    'reset-all': () => requestResetAll(),
    'delete-bodyweight': el => deleteBodyweight(el.dataset.id),
    'close-modal': () => closeModal(),
    'confirm-yes': () => confirmYes()
  };

  function handleActionClick(e) {
    const el = e.target.closest ? e.target.closest('[data-action]') : null;
    if (!el) {
      if (e.target && e.target.classList && e.target.classList.contains('modal-backdrop')) {
        if (state.modal && state.modal.type === 'picker') closePicker(); else closeModal();
      }
      return;
    }
    const act = el.dataset.action;
    const fn = actions[act];
    if (!fn) { console.warn('Acción sin definir:', act); return; }
    if (el.tagName === 'A') e.preventDefault();
    fn(el, e);
  }

  // ---------- Entradas de texto ----------
  function handleInput(e) {
    const t = e.target;
    if (!t || !t.matches) return;
    if (t.matches('[data-set-field]')) {
      const w = data.activeWorkout; if (!w) return;
      const card = t.closest('.ex-card'); const row = t.closest('.set-row');
      if (!card || !row) return;
      const ex = w.exercises.find(x => x.eid === card.dataset.eid);
      const idx = Number(row.dataset.setIdx);
      const s = ex && ex.sets[idx]; if (!s) return;
      const raw = t.value.trim();
      if (t.dataset.setField === 'weight') {
        if (raw === '') s.weight = null;
        else {
          const v = parseNum(raw);
          s.weight = v == null ? null : Math.max(0, fromDisp(v));
        }
      } else {
        if (raw === '') s.reps = null;
        else {
          const v = parseNum(raw);
          s.reps = v == null ? null : Math.max(0, Math.round(v));
        }
      }
      saveData();
      return;
    }
    if (t.matches('[data-picker-search]')) { if (state.picker) { state.picker.query = t.value; updatePickerList(); } return; }
    if (t.matches('[data-library-search]')) { if (state.screen && state.screen.name === 'exercises') { state.screen.query = t.value; updateLibraryList(); } return; }
    if (t.matches('[data-r-name]')) { if (state.screen && state.screen.draft) state.screen.draft.name = t.value; return; }
    if (t.matches('[data-re-field]')) {
      const s = state.screen;
      if (!s || s.name !== 'routine-edit') return;
      const card = t.closest('.re-card'); if (!card) return;
      const re = s.draft.exercises.find(x => x.id === card.dataset.reId); if (!re) return;
      const v = parseInt(t.value.replace(',', '.'), 10);
      if (isNaN(v)) return;
      if (t.dataset.reField === 'sets') re.sets = clamp(v, 1, 20);
      else re.reps = clamp(v, 1, 100);
      return;
    }
    if (t.id === 'profile-name-input') {
      data.settings.name = t.value.slice(0, 30);
      saveData();
    }
  }
  function handleChange(e) {
    const t = e.target;
    if (!t || !t.matches) return;
    if (t.id === 'import-file') {
      const file = t.files && t.files[0];
      t.value = '';
      if (file) handleImportFile(file);
      return;
    }
    if (t.id === 'stats-ex-select') {
      state.statsExerciseId = t.value;
      render();
      return;
    }
    if (t.matches('[data-re-field]')) {
      const s = state.screen;
      if (!s || s.name !== 'routine-edit') return;
      const card = t.closest('.re-card'); if (!card) return;
      const re = s.draft.exercises.find(x => x.id === card.dataset.reId); if (!re) return;
      const v = parseInt(t.value, 10);
      if (t.dataset.reField === 'sets') re.sets = isNaN(v) ? re.sets : clamp(v, 1, 20);
      else re.reps = isNaN(v) ? re.reps : clamp(v, 1, 100);
      t.value = re[t.dataset.reField];
    }
  }
  function handleSubmit(e) {
    const form = e.target;
    if (!form || form.id !== 'modal-form') return;
    e.preventDefault();
    const kind = form.dataset.form;
    if (kind === 'input') submitInputModal();
    else if (kind === 'bodyweight') submitBodyweight();
    else if (kind === 'custom') submitCustomExercise();
  }
  function handleKeydown(e) {
    if (e.key === 'Escape' && state.modal) {
      if (state.modal.type === 'picker') closePicker(); else closeModal();
    }
    if (e.key === 'Enter' && e.target && e.target.id === 'routine-name') { e.preventDefault(); saveRoutine(); }
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.classList && e.target.classList.contains('routine-card')) {
      e.preventDefault();
      const id = e.target.dataset.id;
      if (id) { state.modal = { type: 'routine', routineId: id }; render(); }
    }
  }

  // ---------- Arranque ----------
  function init() {
    document.addEventListener('click', handleActionClick);
    document.addEventListener('input', handleInput);
    document.addEventListener('change', handleChange);
    document.addEventListener('submit', handleSubmit);
    document.addEventListener('keydown', handleKeydown);

    // Repintar gráficas al girar o redimensionar
    let resizeTimer = null;
    window.addEventListener('resize', () => {
      if (resizeTimer) clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { drawCharts(); }, 160);
    });
    window.addEventListener('orientationchange', () => { setTimeout(() => drawCharts(), 260); });

    render();
    setInterval(tick, 250);
    tick();

    // Service worker (solo en contextos seguros: https o localhost)
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      const registerSW = () => {
        navigator.serviceWorker.register('./sw.js').catch(err => console.warn('Service worker no registrado:', err));
      };
      if (document.readyState === 'complete') registerSW();
      else window.addEventListener('load', registerSW);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
