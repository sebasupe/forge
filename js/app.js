// language: JavaScript, file: js/app.js, target: browser (Forge PWA)
// Núcleo: constantes, utilidades, estado, datos y cálculos de entrenamiento.
'use strict';
(function () {
  const LS_KEY = 'forge_data_v1';
  const KG_PER_LB = 0.45359237;
  const ACCENT = '#C9F73A';
  const APP_VERSION = '2.0.0';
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
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    pin: '<path d="M12 17v5M8 3h8l-1.5 5 3.5 4v2H6v-2l3.5-4z"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h4"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    ruler: '<path d="M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2"/>',
    sync: '<path d="M4 12a8 8 0 0 1 14-5M20 12a8 8 0 0 1-14 5M18 3v4h-4M6 21v-4h4"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    medal: '<circle cx="12" cy="15" r="5"/><path d="M8 3h8l-2 6h-4zM12 13v2M10.5 16h3"/>',
    body: '<circle cx="12" cy="4.5" r="2.5"/><path d="M12 7v8M8 10h8M12 15l-3 6M12 15l3 6"/>',
    sparkles: '<path d="M11 3l1.8 4.7L17.5 9.5l-4.7 1.8L11 16l-1.8-4.7L4.5 9.5l4.7-1.8z"/><path d="M18.5 14l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
    zap: '<path d="M13 2L4 14h6l-1 8 9-12h-6z"/>'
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
  // Campos de medidas corporales (clave interna → etiqueta). Peso y masa magra en kg; perímetros en cm.
  const BODY_FIELDS = [
    { key: 'weight', label: 'Peso', kind: 'weight' },
    { key: 'fat', label: '% de grasa', kind: 'pct' },
    { key: 'leanMass', label: 'Masa magra', kind: 'weight' },
    { key: 'neck', label: 'Cuello', kind: 'len' },
    { key: 'shoulder', label: 'Hombros', kind: 'len' },
    { key: 'chest', label: 'Pecho', kind: 'len' },
    { key: 'leftBicep', label: 'Bíceps izq.', kind: 'len' },
    { key: 'rightBicep', label: 'Bíceps der.', kind: 'len' },
    { key: 'leftForearm', label: 'Antebrazo izq.', kind: 'len' },
    { key: 'rightForearm', label: 'Antebrazo der.', kind: 'len' },
    { key: 'abdomen', label: 'Abdomen', kind: 'len' },
    { key: 'waist', label: 'Cintura', kind: 'len' },
    { key: 'hips', label: 'Cadera', kind: 'len' },
    { key: 'leftThigh', label: 'Muslo izq.', kind: 'len' },
    { key: 'rightThigh', label: 'Muslo der.', kind: 'len' },
    { key: 'leftCalf', label: 'Gemelo izq.', kind: 'len' },
    { key: 'rightCalf', label: 'Gemelo der.', kind: 'len' }
  ];
  function bmHasAny(b) {
    if (!b) return false;
    for (let i = 0; i < BODY_FIELDS.length; i++) if (b[BODY_FIELDS[i].key] != null) return true;
    return false;
  }
  function bmDisp(key, stored) {
    if (stored == null) return null;
    const f = BODY_FIELDS.filter(x => x.key === key)[0];
    if (!f) return stored;
    if (f.kind === 'weight') return toDisp(stored);
    if (f.kind === 'len' && unit() === 'lb') return stored / 2.54;
    return stored;
  }
  function bmStore(key, disp) {
    const f = BODY_FIELDS.filter(x => x.key === key)[0];
    if (!f) return disp;
    if (f.kind === 'weight') return fromDisp(disp);
    if (f.kind === 'len' && unit() === 'lb') return disp * 2.54;
    return disp;
  }
  function bmUnitLabel(kind) {
    if (kind === 'weight') return unit();
    if (kind === 'len') return unit() === 'lb' ? 'in' : 'cm';
    if (kind === 'pct') return '%';
    return '';
  }
  function bmFmt(key, stored, dec) {
    const v = bmDisp(key, stored);
    if (v == null) return '';
    const f = BODY_FIELDS.filter(x => x.key === key)[0];
    return fmtNum(v, dec == null ? 1 : dec) + (f && f.kind !== 'pct' ? ' ' + bmUnitLabel(f.kind) : (f && f.kind === 'pct' ? '%' : ''));
  }

  const SET_TYPES = ['normal', 'warmup', 'failure', 'drop'];
  function normSetType(t) { return SET_TYPES.indexOf(t) !== -1 ? t : 'normal'; }
  function normRpe(v) {
    const n = typeof v === 'number' ? v : parseNum(v);
    if (n == null || !isFinite(n) || n <= 0) return null;
    return clamp(Math.round(n * 2) / 2, 1, 10);
  }
  function normWorkoutSet(s) {
    const out = { weight: Number(s.weight) || 0, reps: Number(s.reps) || 0, done: true, type: normSetType(s.type) };
    const rpe = normRpe(s.rpe);
    if (rpe != null) out.rpe = rpe;
    const dur = Number(s.duration);
    if (isFinite(dur) && dur > 0) out.duration = Math.round(dur);
    const dist = Number(s.distance);
    if (isFinite(dist) && dist > 0) out.distance = Math.round(dist);
    const cm = Number(s.custom);
    if (isFinite(cm) && cm !== 0) out.custom = cm;
    return out;
  }

  function defaultData() {
    return {
      version: 2,
      settings: {
        name: '', unit: 'kg', restSeconds: 90, autoRest: true, sound: true,
        exerciseNotes: {},
        hevy: { apiKey: '', auto: true, lastSyncAt: 0, lastResult: null, lastError: null }
      },
      customExercises: [],
      routines: defaultRoutines(),
      routineFolders: [],
      workouts: [],
      activeWorkout: null,
      bodyweight: [],
      hevy: { templates: {}, count: 0, lastEventsCheck: 0 }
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
        sound: st.sound !== false,
        exerciseNotes: {},
        hevy: { apiKey: '', auto: true, lastSyncAt: 0, lastResult: null, lastError: null }
      };
      if (st.exerciseNotes && typeof st.exerciseNotes === 'object') {
        Object.keys(st.exerciseNotes).forEach(k => {
          const v = String(st.exerciseNotes[k] == null ? '' : st.exerciseNotes[k]).trim().slice(0, 240);
          if (v) out.settings.exerciseNotes[String(k)] = v;
        });
      }
      if (st.hevy && typeof st.hevy === 'object') {
        const h = st.hevy;
        out.settings.hevy = {
          apiKey: typeof h.apiKey === 'string' ? h.apiKey.trim().slice(0, 200) : '',
          auto: h.auto !== false,
          lastSyncAt: Number(h.lastSyncAt) || 0,
          lastResult: h.lastResult && typeof h.lastResult === 'object' ? h.lastResult : null,
          lastError: h.lastError && typeof h.lastError === 'object' ? { message: String(h.lastError.message || 'Error'), code: String(h.lastError.code || 'error'), at: Number(h.lastError.at) || 0 } : null
        };
      }
    }
    if (raw.hevy && typeof raw.hevy === 'object') {
      out.hevy = {
        templates: raw.hevy.templates && typeof raw.hevy.templates === 'object' ? raw.hevy.templates : {},
        count: Number(raw.hevy.count) || 0,
        lastEventsCheck: Number(raw.hevy.lastEventsCheck) || 0
      };
    }
    out.customExercises = Array.isArray(raw.customExercises) ? raw.customExercises.filter(e => e && e.id && e.name && e.muscle).map(e => ({ id: String(e.id), name: String(e.name), muscle: MUSCLE_MAP[e.muscle] ? e.muscle : 'fullbody', equipment: EQUIPMENT.indexOf(e.equipment) !== -1 ? e.equipment : 'Otro', custom: true })) : [];
    out.routineFolders = Array.isArray(raw.routineFolders) ? raw.routineFolders.filter(f => f && f.id && f.title).map(f => ({
      id: String(f.id), hevyId: f.hevyId ? String(f.hevyId) : null, title: String(f.title).slice(0, 50), index: Number(f.index) || 0
    })) : [];
    const folderIds = {};
    out.routineFolders.forEach(f => { folderIds[f.id] = true; });
    out.routines = Array.isArray(raw.routines) ? raw.routines.filter(r => r && r.id && r.name).map(r => {
      const rr = {
        id: String(r.id), name: String(r.name), createdAt: Number(r.createdAt) || Date.now(),
        notes: String(r.notes || '').slice(0, 600),
        folderId: r.folderId && folderIds[r.folderId] ? String(r.folderId) : null,
        exercises: Array.isArray(r.exercises) ? r.exercises.filter(e => e && e.exerciseId).map(e => {
          const item = { exerciseId: String(e.exerciseId), sets: clamp(parseInt(e.sets, 10) || 3, 1, 20), reps: clamp(parseInt(e.reps, 10) || 10, 1, 100) };
          if (e.notes) item.notes = String(e.notes).slice(0, 240);
          if (e.restSeconds != null && isFinite(Number(e.restSeconds))) item.restSeconds = clamp(Math.round(Number(e.restSeconds)), 0, 600);
          if (e.supersetId != null && e.supersetId !== '' && isFinite(Number(e.supersetId))) item.supersetId = Number(e.supersetId);
          if (Array.isArray(e.hevySets)) item.hevySets = e.hevySets;
          return item;
        }) : []
      };
      if (r.hevyId) rr.hevyId = String(r.hevyId);
      if (r.source) rr.source = String(r.source);
      if (r.updatedAt) rr.updatedAt = String(r.updatedAt);
      return rr;
    }) : base.routines;
    out.workouts = Array.isArray(raw.workouts) ? raw.workouts.filter(w => w && w.id && w.startedAt).map(w => {
      const ww = {
        id: String(w.id), name: String(w.name || 'Entrenamiento'), routineId: w.routineId || null,
        description: String(w.description || '').slice(0, 600),
        startedAt: Number(w.startedAt) || Date.now(), finishedAt: Number(w.finishedAt) || Number(w.startedAt) + 3600000,
        exercises: Array.isArray(w.exercises) ? w.exercises.filter(e => e && e.exerciseId).map(e => {
          const ex = { exerciseId: String(e.exerciseId), notes: String(e.notes || ''), sets: Array.isArray(e.sets) ? e.sets.filter(s => s && typeof s === 'object').map(normWorkoutSet) : [] };
          if (e.supersetId != null && e.supersetId !== '' && isFinite(Number(e.supersetId))) ex.supersetId = Number(e.supersetId);
          if (e.hevyTemplateId) ex.hevyTemplateId = String(e.hevyTemplateId);
          return ex;
        }) : []
      };
      ['hevyId', 'hevyUpdatedAt', 'source', 'csvKey'].forEach(k => { if (w[k] != null && w[k] !== '') ww[k] = String(w[k]); });
      if (Number(w.updatedLocallyAt)) ww.updatedLocallyAt = Number(w.updatedLocallyAt);
      return ww;
    }) : [];
    out.bodyweight = Array.isArray(raw.bodyweight) ? raw.bodyweight.filter(b => b && b.date).map(b => {
      const entry = { id: String(b.id || uid('bw')), date: String(b.date), weight: Number(b.weight) || 0 };
      BODY_FIELDS.forEach(f => {
        if (f.key === 'weight') return;
        const v = Number(b[f.key]);
        if (b[f.key] != null && b[f.key] !== '' && isFinite(v)) entry[f.key] = round(v, 4);
      });
      if (b.hevy) entry.hevy = true;
      return entry;
    }).filter(bmHasAny) : [];
    const aw = raw.activeWorkout;
    if (aw && typeof aw === 'object' && aw.id && aw.startedAt && Array.isArray(aw.exercises)) {
      out.activeWorkout = {
        id: String(aw.id), name: String(aw.name || 'Entrenamiento'), routineId: aw.routineId || null,
        startedAt: Number(aw.startedAt) || Date.now(),
        exercises: aw.exercises.filter(e => e && e.eid && e.exerciseId).map(e => {
          const ex = {
            eid: String(e.eid), exerciseId: String(e.exerciseId), notes: String(e.notes || ''),
            sets: Array.isArray(e.sets) ? e.sets.map(s => {
              const o = {
                weight: s && s.weight != null && isFinite(Number(s.weight)) ? Number(s.weight) : null,
                reps: s && s.reps != null && isFinite(Number(s.reps)) ? Number(s.reps) : null,
                done: !!(s && s.done),
                type: s && SET_TYPES.indexOf(s.type) !== -1 ? s.type : 'normal'
              };
              const rpe = s ? normRpe(s.rpe) : null;
              if (rpe != null) o.rpe = rpe;
              return o;
            }) : []
          };
          if (e.supersetId != null && e.supersetId !== '' && isFinite(Number(e.supersetId))) ex.supersetId = Number(e.supersetId);
          return ex;
        })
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
    statsBmMetric: 'weight',
    statsMuscleRange: 30,
    statsFrame: 'all',
    exChartMetric: 'e1rm',
    routineFolder: 'all',
    hevyBusy: false,
    hevyPhase: null,
    weDraft: null,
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
  function workoutReps(w) {
    let n = 0;
    (w.exercises || []).forEach(ex => workingSets(ex).forEach(s => { n += Number(s.reps) || 0; }));
    return n;
  }
  function workoutMuscles(w) {
    const map = {};
    (w.exercises || []).forEach(ex => {
      const id = getExercise(ex.exerciseId).muscle;
      workingSets(ex).forEach(() => { map[id] = (map[id] || 0) + 1; });
    });
    return Object.keys(map).map(id => ({ id: id, name: getMuscle(id).name, color: getMuscle(id).color, count: map[id] })).sort((a, b) => b.count - a.count);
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
  // Busca por nombre en español, nombre en inglés y alias (para encontrar ejercicios de Hevy).
  function exMatchesQuery(e, query) {
    const tokens = norm(query).split(/\s+/).filter(Boolean);
    if (!tokens.length) return true;
    if (!e) return false;
    const hay = norm([e.name, e.en, Array.isArray(e.aliases) ? e.aliases.join(' ') : ''].filter(Boolean).join(' '));
    return tokens.every(t => hay.indexOf(t) !== -1);
  }
  function fmtDistance(m) {
    if (!(m > 0)) return '';
    return fmtNum(m / 1000, 2) + ' km';
  }
  function fmtSetDuration(sec) {
    const s = Math.max(0, Math.round(sec));
    if (s >= 3600) { const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60; return h + ':' + pad2(m) + ':' + pad2(r); }
    if (s >= 60) return Math.floor(s / 60) + ':' + pad2(s % 60);
    return s + ' s';
  }
  function loadPhaseLabel(phase) {
    const map = { auth: 'Conectando con Hevy…', templates: 'Descargando ejercicios…', routines: 'Sincronizando rutinas…', workouts: 'Sincronizando entrenamientos…', measurements: 'Sincronizando medidas…' };
    return map[phase] || 'Sincronizando…';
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
    if (m.type === 'year-review') attachYearScroll();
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
      else if (state.screen.name === 'tools') html = renderTools();
      else html = renderTab() + renderNav();
    } else {
      html = renderTab() + renderNav();
    }
    app.innerHTML = html;
    if (routeKey !== lastRouteKey) { lastRouteKey = routeKey; window.scrollTo(0, 0); }
    requestAnimationFrame(() => { drawCharts(); updateCalcs(); });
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
    const yrDef = yearReviewDefaultYear();
    const yrWsHome = data.workouts.filter(w => new Date(w.startedAt).getFullYear() === yrDef);
    const yrVolHome = yrWsHome.reduce((a, w) => a + workoutVolumeKg(w), 0);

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
          '<button class="quick-tile card" data-action="open-bodyweight"><span class="qt-ic">' + icon('ruler', 20) + '</span><span><strong>' + (bw && bw.latest.weight > 0 ? fmtWeight(bw.latest.weight, true, 1) : 'Medidas') + '</strong><small>' + (bw ? 'Peso y perímetros' : 'Añadir medidas') + '</small></span></button>' +
        '</div>' +
        (yrWsHome.length ? '<button class="home-recap card" type="button" data-action="open-year-review" data-year="' + yrDef + '">' +
          '<span class="hr-ic">' + icon('sparkles', 20) + '</span>' +
          '<span class="hr-txt"><strong>Resumen ' + yrDef + '</strong><small>' + yrWsHome.length + (yrWsHome.length === 1 ? ' entreno' : ' entrenos') + ' · ' + fmtVolume(yrVolHome, true, 0) + ' · Mira tu año en cifras</small></span>' +
          icon('right', 18) +
        '</button>' : '') +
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
  function folderById(id) { return data.routineFolders.find(f => f.id === id) || null; }
  function foldersSorted() { return data.routineFolders.slice().sort((a, b) => (Number(a.index) || 0) - (Number(b.index) || 0)); }
  function renderRoutines() {
    const folders = foldersSorted();
    const hasFolders = folders.length > 0 || data.routines.some(r => r.folderId);
    const emptyHtml = emptyState('dumbbell', 'Crea tu primera rutina', 'Agrupa tus ejercicios con series y repeticiones objetivo, o sincroniza tus rutinas de Hevy desde Ajustes.', '<button class="btn btn-primary btn-sm" data-action="new-routine">' + icon('plus', 16) + ' Crear rutina</button>');
    let body;
    if (!data.routines.length && !folders.length) {
      body = emptyHtml;
    } else if (!hasFolders) {
      body = '<p class="muted small-text mb-12">Toca una rutina para ver el detalle o pulsa ▶ para empezar directamente.</p>' + data.routines.map(renderRoutineCard).join('');
    } else {
      let filter = state.routineFolder || 'all';
      if (filter !== 'all' && filter !== 'none' && !folders.some(f => f.id === filter)) { filter = 'all'; state.routineFolder = 'all'; }
      const chips = '<div class="chips-scroll folder-chips">' +
        '<button class="chip ' + (filter === 'all' ? 'active' : '') + '" data-action="routine-folder" data-folder="all">Todas</button>' +
        folders.map(f => '<button class="chip ' + (filter === f.id ? 'active' : '') + '" data-action="routine-folder" data-folder="' + esc(f.id) + '">' + icon('folder', 14) + ' ' + esc(f.title) + '</button>').join('') +
        '<button class="chip ' + (filter === 'none' ? 'active' : '') + '" data-action="routine-folder" data-folder="none">Sin carpeta</button>' +
        '</div>';
      const sections = folders.map(f => ({ id: f.id, title: f.title, folder: f }));
      sections.push({ id: 'none', title: 'Sin carpeta', folder: null });
      let groupsHtml = '';
      sections.forEach(sec => {
        if (filter !== 'all' && filter !== sec.id) return;
        const list = data.routines.filter(r => (sec.id === 'none' ? (!r.folderId || !folderById(r.folderId)) : r.folderId === sec.id));
        if (!list.length) return;
        groupsHtml += '<section class="folder-section"><div class="folder-head">' +
          '<span class="folder-title">' + icon('folder', 16) + '<strong>' + esc(sec.title) + '</strong><small>' + list.length + (list.length === 1 ? ' rutina' : ' rutinas') + '</small></span>' +
          (sec.folder && !sec.folder.hevyId ? '<button class="icon-btn subtle danger" type="button" data-action="delete-folder" data-id="' + esc(sec.folder.id) + '" aria-label="Eliminar carpeta">' + icon('trash', 16) + '</button>' : '') +
          '</div>' + list.map(renderRoutineCard).join('') + '</section>';
      });
      if (!groupsHtml) groupsHtml = '<div class="card pad muted small-text">' + (data.routines.length ? 'No hay rutinas en esta carpeta.' : 'Aún no tienes rutinas. Crea una o sincroniza con Hevy desde Ajustes.') + '</div>';
      body = '<p class="muted small-text mb-8">Toca una rutina para ver el detalle o pulsa ▶ para empezar directamente.</p>' + chips + groupsHtml;
    }
    return '<div class="view tab-view">' +
      '<header class="top-bar"><div class="page-title">Rutinas</div><button class="btn btn-primary btn-sm" data-action="new-routine">' + icon('plus', 16) + ' Nueva</button></header>' +
      '<main class="content">' + body + '</main>' +
    '</div>';
  }

  function renderRoutineEditor() {
    const s = state.screen, d = s.draft;
    const rows = d.exercises.map(re => {
      const ex = getExercise(re.exerciseId);
      const m = getMuscle(ex.muscle);
      const hasSs = re.supersetId != null && re.supersetId !== '';
      return '<div class="re-card card" data-re-id="' + esc(re.id) + '">' +
        '<div class="re-main"><span class="muscle-dot" style="background:' + m.color + '"></span><div><strong>' + esc(ex.name) + '</strong><small>' + esc(m.name) + ' · ' + esc(ex.equipment) + (hasSs ? ' · <span class="ss-pill">Superserie</span>' : '') + '</small></div></div>' +
        '<div class="re-fields">' +
          '<label class="mini-field"><span>Series</span><input type="text" inputmode="numeric" data-re-field="sets" value="' + esc(re.sets) + '" autocomplete="off"></label>' +
          '<span class="re-x">×</span>' +
          '<label class="mini-field"><span>Reps</span><input type="text" inputmode="numeric" data-re-field="reps" value="' + esc(re.reps) + '" autocomplete="off"></label>' +
          '<button class="icon-btn subtle danger" type="button" data-action="routine-remove-ex" data-re-id="' + esc(re.id) + '" aria-label="Quitar ejercicio">' + icon('trash', 18) + '</button>' +
        '</div>' +
        '<div class="re-extra">' +
          '<input class="text-input re-note" type="text" data-re-field="notes" maxlength="240" placeholder="Nota para esta rutina (opcional)" value="' + esc(re.notes || '') + '" autocomplete="off">' +
          '<button class="chip ' + (hasSs ? 'active' : '') + '" type="button" data-action="routine-toggle-ss" data-re-id="' + esc(re.id) + '">' + icon('repeat', 13) + ' Superserie</button>' +
        '</div>' +
      '</div>';
    }).join('');
    const folders = foldersSorted();
    const folderOpts = '<option value="">Sin carpeta</option>' + folders.map(f => '<option value="' + esc(f.id) + '" ' + (d.folderId === f.id ? 'selected' : '') + '>' + esc(f.title) + '</option>').join('');
    return '<div class="screen">' +
      '<header class="top-bar sub-bar"><button class="icon-btn" type="button" data-action="routine-cancel" aria-label="Volver">' + icon('back', 22) + '</button><div class="sub-title">' + (s.isNew ? 'Nueva rutina' : 'Editar rutina') + '</div><button class="btn btn-primary btn-sm" type="button" data-action="routine-save">Guardar</button></header>' +
      '<main class="content">' +
        '<label class="field-label" for="routine-name">Nombre de la rutina</label>' +
        '<input class="text-input big-input" id="routine-name" data-r-name type="text" maxlength="40" placeholder="Ej. Empuje A" value="' + esc(d.name) + '" autocomplete="off">' +
        '<div class="form-row mt-12">' +
          '<label class="mini-field grow"><span>Carpeta</span><select class="text-input select-input" id="routine-folder">' + folderOpts + '</select></label>' +
          '<button class="btn btn-outline btn-sm" type="button" data-action="routine-new-folder">' + icon('folder', 16) + ' Nueva</button>' +
        '</div>' +
        '<label class="field-label mt-12" for="routine-notes">Notas de la rutina (opcional)</label>' +
        '<textarea class="text-input textarea-input" id="routine-notes" data-r-notes rows="2" maxlength="600" placeholder="Ej. Calentar 8 min, descanso 2 min entre series…">' + esc(d.notes || '') + '</textarea>' +
        '<div class="section-head mt-20"><h2>Ejercicios</h2><span class="muted tiny">' + d.exercises.length + ' ejercicios</span></div>' +
        (d.exercises.length ? rows : '<div class="card pad muted small-text mb-12">Añade ejercicios con sus series y repeticiones objetivo.</div>') +
        '<button class="btn btn-outline btn-block" type="button" data-action="open-picker" data-context="routine">' + icon('plus', 18) + ' Añadir ejercicio</button>' +
      '</main>' +
    '</div>';
  }

  // ---------- Biblioteca de ejercicios ----------
  function libraryListHtml() {
    const s = state.screen || {};
    const muscle = s.muscle || 'all';
    const list = allExercises().filter(e => (muscle === 'all' || e.muscle === muscle) && exMatchesQuery(e, s.query || ''));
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
        type: 'normal',
        rpe: null
      });
    }
    return sets;
  }
  function buildWorkoutFromRoutine(routine) {
    return {
      id: uid('w'), name: routine.name, routineId: routine.id, startedAt: Date.now(),
      exercises: routine.exercises.map(re => {
        const item = { eid: uid('ue'), exerciseId: re.exerciseId, notes: re.notes || '', sets: prefillSets(re.exerciseId, re.sets, re.reps) };
        if (re.supersetId != null && re.supersetId !== '') item.supersetId = Number(re.supersetId);
        return item;
      })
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
      exercises: (w.exercises || []).map(ex => {
        const item = {
          eid: uid('ue'), exerciseId: ex.exerciseId, notes: ex.notes || '',
          sets: (ex.sets || []).length ? ex.sets.map(s => {
            const o = { weight: Number(s.weight) || 0, reps: Number(s.reps) || null, done: false, type: s.type || 'normal', rpe: s.rpe != null ? s.rpe : null };
            return o;
          }) : prefillSets(ex.exerciseId, 3, null)
        };
        if (ex.supersetId != null && ex.supersetId !== '') item.supersetId = Number(ex.supersetId);
        return item;
      })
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

  function supersetKey(ex) {
    return ex && ex.supersetId != null && ex.supersetId !== '' ? String(ex.supersetId) : null;
  }
  function groupBySuperset(list) {
    const blocks = [];
    (list || []).forEach(ex => {
      const sid = supersetKey(ex);
      const last = blocks[blocks.length - 1];
      if (sid != null && last && last.sid === sid) last.items.push(ex);
      else blocks.push({ sid: sid, items: [ex] });
    });
    return blocks;
  }
  function nextSupersetId(w) {
    let max = -1;
    (w.exercises || []).forEach(ex => { if (supersetKey(ex) != null) { const n = Number(ex.supersetId); if (isFinite(n) && n > max) max = n; } });
    return max + 1;
  }
  function renderActive() {
    const w = data.activeWorkout;
    const blocks = groupBySuperset(w.exercises);
    const cards = blocks.map(b => {
      if (b.sid != null && b.items.length > 1) return '<div class="superset-group" data-superset="' + esc(b.sid) + '"><div class="superset-label">' + icon('repeat', 13) + ' Superserie</div>' + b.items.map(renderActiveExercise).join('') + '</div>';
      return b.items.map(renderActiveExercise).join('');
    }).join('');
    const restOn = !!(state.rest.endAt && Date.now() < state.rest.endAt);
    const restRemain = restOn ? state.rest.endAt - Date.now() : 0;
    const restPct = restOn ? clamp((1 - restRemain / (Math.max(1, state.rest.duration) * 1000)) * 100, 0, 100) : 0;
    return '<div class="active-screen">' +
      '<header class="top-bar active-header">' +
        '<button class="icon-btn" type="button" data-action="minimize-workout" aria-label="Minimizar entrenamiento">' + icon('back', 22) + '</button>' +
        '<div class="active-title"><button class="title-btn" type="button" data-action="rename-workout">' + esc(w.name) + icon('edit', 13) + '</button><span class="active-clock" data-elapsed>' + fmtElapsed(Date.now() - w.startedAt) + '</span></div>' +
        '<button class="icon-btn" type="button" data-action="open-workout-menu" aria-label="Más opciones">' + icon('more', 22) + '</button>' +
      '</header>' +
      '<main class="content active-body">' +
        '<div class="active-meta"><span>' + esc(fmtDateMed(w.startedAt)) + '</span><span>·</span><span>' + w.exercises.length + (w.exercises.length === 1 ? ' ejercicio' : ' ejercicios') + '</span><span>·</span><span>' + unit().toUpperCase() + '</span></div>' +
        (w.exercises.length ? cards
          : '<div class="empty card"><div class="empty-ic">' + icon('dumbbell', 26) + '</div><h3>Empieza tu entrenamiento</h3><p>Añade un ejercicio para registrar tus series. Los pesos de tu última sesión se rellenan solos.</p></div>') +
        '<button class="btn btn-outline btn-block mt-12" type="button" data-action="open-picker" data-context="workout">' + icon('plus', 18) + ' Añadir ejercicio</button>' +
      '</main>' +
      '<div class="rest-bar' + (restOn ? '' : ' hidden') + '" id="rest-bar" aria-live="polite"><div class="rest-fill" id="rest-fill" style="width:' + restPct + '%"></div>' +
        '<div class="rest-content"><span class="rest-label">' + icon('timer', 16) + ' Descanso</span><strong id="rest-time">' + fmtClock(restRemain) + '</strong>' +
        '<span class="rest-actions"><button class="rest-btn" type="button" data-action="rest-minus">−15 s</button><button class="rest-btn" type="button" data-action="rest-plus">+15 s</button><button class="rest-btn primary" type="button" data-action="rest-skip">Saltar</button></span></div></div>' +
      '<footer class="active-footer"><button class="btn btn-primary btn-block btn-lg" type="button" data-action="finish-workout">' + icon('check', 20) + ' Terminar entrenamiento</button></footer>' +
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
    const pinned = data.settings.exerciseNotes && data.settings.exerciseNotes[e.exerciseId];
    const inSuperset = supersetKey(e) != null;
    const rows = e.sets.map((s, i) => {
      const prev = prevSets[i];
      const prevHtml = prev ? fmtWeight(prev.weight, false, 1) + '×' + prev.reps : '—';
      const mark = s.type === 'warmup' ? 'W' : s.type === 'failure' ? 'F' : s.type === 'drop' ? 'D' : '';
      return '<div class="set-row t-' + (s.type || 'normal') + ' ' + (s.done ? 'done' : '') + '" data-set-idx="' + i + '">' +
        '<button class="set-num" type="button" data-action="open-set-menu" data-eid="' + esc(e.eid) + '" data-idx="' + i + '" aria-label="Opciones de la serie ' + (i + 1) + '">' + (mark ? '<i>' + mark + '</i>' : '') + '<span>' + (i + 1) + '</span></button>' +
        '<span class="set-prev">' + prevHtml + '</span>' +
        '<input class="set-input" type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" onfocus="this.select()" data-set-field="weight" value="' + esc(weightInput(s.weight)) + '" placeholder="0" aria-label="Peso serie ' + (i + 1) + '">' +
        '<input class="set-input" type="text" inputmode="numeric" autocomplete="off" autocapitalize="off" spellcheck="false" onfocus="this.select()" data-set-field="reps" value="' + (s.reps == null ? '' : esc(String(s.reps))) + '" placeholder="0" aria-label="Repeticiones serie ' + (i + 1) + '">' +
        '<input class="set-input rpe-input" type="text" inputmode="decimal" autocomplete="off" autocapitalize="off" spellcheck="false" onfocus="this.select()" data-set-field="rpe" value="' + (s.rpe != null ? esc(String(s.rpe)) : '') + '" placeholder="—" aria-label="RPE serie ' + (i + 1) + '">' +
        '<button class="set-check ' + (s.done ? 'checked' : '') + '" type="button" data-action="toggle-set" data-eid="' + esc(e.eid) + '" data-idx="' + i + '" aria-label="' + (s.done ? 'Desmarcar' : 'Completar') + ' serie ' + (i + 1) + '">' + icon('check', 18) + '</button>' +
      '</div>';
    }).join('');
    return '<section class="ex-card card' + (inSuperset ? ' in-superset' : '') + '" data-eid="' + esc(e.eid) + '">' +
      '<div class="ex-head"><div class="ex-title"><h3><button class="link-title" type="button" data-action="open-exercise-detail" data-exercise="' + esc(ex.id) + '">' + esc(ex.name) + '</button></h3>' +
        '<span class="ex-sub"><i class="muscle-dot sm" style="background:' + m.color + '"></i>' + esc(m.name) + ' · ' + esc(ex.equipment) + (inSuperset ? ' · <span class="ss-pill">Superserie</span>' : '') + '</span></div>' +
        '<button class="icon-btn subtle" type="button" data-action="open-exercise-menu" data-eid="' + esc(e.eid) + '" aria-label="Opciones del ejercicio">' + icon('more', 20) + '</button></div>' +
      '<div class="ex-last">' + esc(lastText) + '</div>' +
      (pinned ? '<div class="ex-note pinned">' + icon('pin', 13) + '<span>' + esc(pinned) + '</span></div>' : '') +
      (e.notes ? '<div class="ex-note">' + icon('note', 13) + '<span>' + esc(e.notes) + '</span></div>' : '') +
      '<div class="set-table"><div class="set-row set-head"><span>Serie</span><span>Ant.</span><span>' + unit().toUpperCase() + '</span><span>Reps</span><span>RPE</span><span></span></div>' + rows + '</div>' +
      '<button class="add-set-btn" type="button" data-action="add-set" data-eid="' + esc(e.eid) + '">' + icon('plus', 16) + ' Añadir serie</button>' +
    '</section>';
  }

  function toggleSetDone(eid, idx) {
    const w = data.activeWorkout; if (!w) return;
    const ex = w.exercises.find(e => e.eid === eid); if (!ex) return;
    const s = ex.sets[idx]; if (!s) return;
    if (!s.done) {
      if (!(Number(s.reps) > 0) && !(Number(s.duration) > 0)) {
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
      ? { weight: src.weight, reps: src.reps, done: false, type: 'normal', rpe: null }
      : { weight: null, reps: null, done: false, type: 'normal', rpe: null });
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
  function toggleSuperset(eid) {
    const w = data.activeWorkout; if (!w) return;
    const idx = w.exercises.findIndex(e => e.eid === eid);
    if (idx < 0) return;
    const ex = w.exercises[idx];
    if (supersetKey(ex) != null) {
      ex.supersetId = null;
      state.modal = null;
      saveData(true);
      render();
      toast('Ejercicio fuera de la superserie');
      return;
    }
    const next = w.exercises[idx + 1];
    if (!next) { toast('Añade otro ejercicio debajo para formar la superserie'); return; }
    const sid = nextSupersetId(w);
    ex.supersetId = sid;
    if (supersetKey(next) == null) {
      next.supersetId = sid;
      const after = w.exercises[idx + 2];
      if (after && supersetKey(after) === supersetKey(next)) after.supersetId = sid;
    }
    state.modal = null;
    saveData(true);
    render();
    toast('Superserie creada: descansa al terminar los dos ejercicios');
  }
  function finishWorkout() {
    const w = data.activeWorkout; if (!w) return;
    const cleaned = {
      id: w.id, name: w.name || 'Entrenamiento', routineId: w.routineId || null,
      description: w.description || '', startedAt: w.startedAt, finishedAt: Date.now(), exercises: []
    };
    w.exercises.forEach(ex => {
      const sets = ex.sets.filter(s => s.done && (Number(s.reps) > 0 || Number(s.duration) > 0)).map(s => {
        const o = { weight: Number(s.weight) || 0, reps: Number(s.reps) || 0, done: true, type: s.type || 'normal' };
        if (Number(s.rpe) > 0) o.rpe = normRpe(s.rpe);
        if (Number(s.duration) > 0) o.duration = Math.round(Number(s.duration));
        if (Number(s.distance) > 0) o.distance = Math.round(Number(s.distance));
        return o;
      });
      if (sets.length) {
        const item = { exerciseId: ex.exerciseId, notes: ex.notes || '', sets: sets };
        if (supersetKey(ex) != null) item.supersetId = Number(ex.supersetId);
        cleaned.exercises.push(item);
      }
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
    const list = allExercises().filter(e => (muscle === 'all' || e.muscle === muscle) && exMatchesQuery(e, p.query || ''));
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
    if (ctx === 'edit-workout') {
      const we = state.weDraft;
      if (!we) return;
      we.draft.exercises.push({ exerciseId: exerciseId, notes: '', sets: [{ weight: null, reps: null, rpe: null, type: 'normal' }] });
      state.picker = null; state.modal = { type: 'workout-edit' };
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
    const nameRaw = data.settings.name.trim();
    const initials = nameRaw ? nameRaw.split(/\s+/).slice(0, 2).map(x => x.charAt(0).toUpperCase()).join('') : '';
    const firstTs = data.workouts.length ? Math.min.apply(null, data.workouts.map(w => w.startedAt)) : 0;
    const activeDaysTotal = {};
    data.workouts.forEach(w => { activeDaysTotal[dayKey(w.startedAt)] = true; });
    const yrDef = yearReviewDefaultYear();
    const yrQuickWs = data.workouts.filter(w => new Date(w.startedAt).getFullYear() === yrDef);
    const yrBannerSub = yrQuickWs.length
      ? yrQuickWs.length + (yrQuickWs.length === 1 ? ' entreno' : ' entrenos') + ' · ' + fmtVolume(yrQuickWs.reduce((a, w) => a + workoutVolumeKg(w), 0), true, 0)
      : 'Tu año en cifras, serie a serie';
    const statsFrame = state.statsFrame === '12w' || state.statsFrame === 'year' ? state.statsFrame : 'all';
    const frameInfo = statsFrameTotals(statsFrame);
    const frameSub = statsFrame === '12w' ? 'Últimas 12 semanas' : statsFrame === 'year' ? 'Este año' : 'Todo tu historial';
    const heatmap = activityHeatmapHtml();
    const profileHtml =
      '<section class="profile-head card">' +
        '<div class="profile-ava">' + (initials ? esc(initials) : icon('user', 24)) + '</div>' +
        '<div class="profile-id"><strong class="profile-name">' + esc(nameRaw || 'Atleta Forge') + '</strong>' +
          '<small>' + (firstTs ? 'Forjando desde ' + esc(monthShort(new Date(firstTs)) + ' ' + new Date(firstTs).getFullYear()) : 'Tu primer entreno te espera') + '</small></div>' +
        '<button class="icon-btn subtle" type="button" data-action="open-settings" aria-label="Ajustes">' + icon('gear', 20) + '</button>' +
      '</section>' +
      '<div class="profile-totals">' +
        '<div><strong>' + fmtInt(totalWorkouts) + '</strong><span>Entrenos</span></div>' +
        '<div><strong>' + fmtInt(Object.keys(activeDaysTotal).length) + '</strong><span>Días activos</span></div>' +
        '<div><strong>' + streak + '</strong><span>Racha sem.</span></div>' +
      '</div>' +
      '<section class="dash-section">' +
        '<button class="yr-banner" type="button" data-action="open-year-review" data-year="' + yrDef + '">' +
          '<span class="yr-banner-ic">' + icon('sparkles', 20) + '</span>' +
          '<span class="yr-banner-txt"><strong>Resumen ' + yrDef + '</strong><small>' + esc(yrBannerSub) + '</small></span>' +
          icon('right', 18) +
        '</button>' +
        '<div class="dash-grid">' +
          '<button class="dash-tile card" type="button" data-action="goto-tab" data-tab="history"><span class="dt-ic">' + icon('calendar', 19) + '</span><strong>Calendario</strong><small>Tu historial por días</small></button>' +
          '<button class="dash-tile card" type="button" data-action="goto-exercises"><span class="dt-ic">' + icon('book', 19) + '</span><strong>Ejercicios</strong><small>' + allExercises().length + ' en la biblioteca</small></button>' +
          '<button class="dash-tile card" type="button" data-action="dash-measures"><span class="dt-ic">' + icon('ruler', 19) + '</span><strong>Medidas</strong><small>' + (data.bodyweight.length ? data.bodyweight.length + (data.bodyweight.length === 1 ? ' registro' : ' registros') : 'Peso y perímetros') + '</small></button>' +
          '<button class="dash-tile card" type="button" data-action="dash-stats"><span class="dt-ic">' + icon('chartUp', 19) + '</span><strong>Estadísticas</strong><small>Rangos, músculos y récords</small></button>' +
        '</div>' +
      '</section>';
    const rangeDays = state.statsMuscleRange || 30;
    const muscleMap = bodyMapData(rangeDays);
    const muscles = muscleSetsSince(Date.now() - rangeDays * 86400000);
    const muscleTotal = muscles.reduce((a, m) => a + m.count, 0);
    const muscleHtml = muscles.length
      ? '<div class="hbars">' + muscles.map(m =>
          '<div class="hbar-row"><span class="hbar-label"><i style="background:' + m.color + '"></i>' + esc(m.name) + '</span>' +
          '<span class="hbar-track"><i style="width:' + Math.max(6, Math.round((m.count / muscles[0].count) * 100)) + '%;background:' + m.color + '"></i></span>' +
          '<span class="hbar-val">' + m.count + '</span></div>'
        ).join('') + '</div>'
      : '<p class="muted small-text">Sin series registradas en los últimos ' + rangeDays + ' días.</p>';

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
    const bmMetrics = BODY_FIELDS.filter(f => bwSorted.some(b => f.key === 'weight' ? (Number(b.weight) > 0) : b[f.key] != null));
    if (!bmMetrics.some(f => f.key === state.statsBmMetric) && bmMetrics.length) state.statsBmMetric = bmMetrics[0].key;
    const bmKey = state.statsBmMetric || 'weight';
    const bmField = BODY_FIELDS.find(f => f.key === bmKey) || BODY_FIELDS[0];
    const bmWith = bwSorted.filter(b => bmKey === 'weight' ? (Number(b.weight) > 0) : b[bmKey] != null);
    const bmLast = bmWith[bmWith.length - 1];
    const bmPrev = bmWith[0];
    let bwDelta = '';
    if (bmLast && bmPrev && bmWith.length > 1) {
      const diff = bmDisp(bmKey, bmLast[bmKey]) - bmDisp(bmKey, bmPrev[bmKey]);
      const dec = bmField.kind === 'pct' ? 1 : 1;
      bwDelta = (diff > 0 ? '+' : '') + fmtNum(diff, dec) + ' ' + bmUnitLabel(bmField.kind) + ' desde el inicio';
    }
    const bmSelect = bmMetrics.length > 1
      ? '<select class="text-input select-input slim-select" id="stats-bm-select" aria-label="Medida a graficar">' + bmMetrics.map(f => '<option value="' + f.key + '" ' + (f.key === bmKey ? 'selected' : '') + '>' + esc(f.label) + '</option>').join('') + '</select>'
      : '';
    const bwHtml = '<div class="row-between"><div>' +
        (bmLast ? '<strong class="big-value">' + esc(bmFmt(bmKey, bmLast[bmKey], 1)) + '</strong><div class="muted tiny">' + esc(bmField.label) + ' · ' + esc(fmtDateMed(isoToTs(bmLast.date))) + (bwDelta ? ' · ' + esc(bwDelta) : '') + '</div>' : '<p class="muted small-text">Aún no registras medidas corporales.</p>') +
      '</div><button class="btn btn-outline btn-sm" data-action="open-bodyweight">' + icon('plus', 16) + ' Registrar</button></div>' +
      (bmSelect ? '<div class="mt-8">' + bmSelect + '</div>' : '') +
      '<div class="chart-wrap mt-8"><canvas id="bw-chart"></canvas></div>';

    const badges = yearlyPRBadges();
    const badgesHtml = badges.length
      ? '<div class="badge-list">' + badges.map(b =>
          '<div class="pr-badge card"><span class="badge-ic">' + icon('medal', 20) + '</span><div class="badge-main"><strong>' + b.year + '</strong><small>' + b.count + (b.count === 1 ? ' récord personal' : ' récords personales') + (b.topExercise ? ' · ' + esc(b.topExercise) : '') + '</small></div></div>'
        ).join('') + '</div>'
      : '<p class="muted small-text">Tus medallas anuales aparecerán cuando superes tus marcas del año.</p>';

    return '<div class="view tab-view">' +
      '<header class="top-bar"><div class="page-title">Progreso</div><span class="pill">' + unit().toUpperCase() + '</span></header>' +
      '<main class="content">' +
        profileHtml +
        '<div class="stat-grid" id="stats-grid">' +
          '<div class="stat-card card"><span class="stat-ic">' + icon('dumbbell', 18) + '</span><strong>' + fmtInt(totalWorkouts) + '</strong><small>Entrenamientos</small></div>' +
          '<div class="stat-card card"><span class="stat-ic">' + icon('chartUp', 18) + '</span><strong>' + fmtVolume(totalVolKg, false, 0) + '</strong><small>' + unit() + ' de volumen</small></div>' +
          '<div class="stat-card card"><span class="stat-ic">' + icon('clock', 18) + '</span><strong>' + esc(fmtTotalHours(totalMs)) + '</strong><small>Tiempo entrenando</small></div>' +
          '<div class="stat-card card"><span class="stat-ic">' + icon('flame', 18) + '</span><strong>' + streak + '</strong><small>' + (streak === 1 ? 'Semana de racha' : 'Semanas de racha') + '</small></div>' +
        '</div>' +

        '<section class="card pad frame-card" id="sec-stats">' +
          '<div class="row-between mb-12"><div><h2 class="card-title">Estadísticas</h2><small class="muted tiny">' + frameSub + '</small></div>' +
          segmented([{ value: '12w', label: '12 sem' }, { value: 'year', label: 'Año' }, { value: 'all', label: 'Todo' }], statsFrame, 'stats-frame', 'frame') + '</div>' +
          '<div class="frame-stats">' +
            '<div><strong>' + fmtInt(frameInfo.count) + '</strong><small>Entrenos</small></div>' +
            '<div><strong>' + fmtVolume(frameInfo.volumeKg, false, 0) + '</strong><small>' + unit() + ' volumen</small></div>' +
            '<div><strong>' + esc(fmtTotalHours(frameInfo.durationMs)) + '</strong><small>Tiempo</small></div>' +
            '<div><strong>' + fmtInt(frameInfo.reps) + '</strong><small>Reps</small></div>' +
          '</div>' +
        '</section>' +

        '<section class="card pad heatmap-card">' +
          '<div class="mb-12"><h2 class="card-title">Constancia</h2><small class="muted tiny">Últimas 16 semanas de entrenamiento</small></div>' +
          heatmap.html +
        '</section>' +

        '<section class="card pad chart-card">' +
          '<div class="row-between mb-8"><div><h2 class="card-title">Progreso semanal</h2><small class="muted tiny">Últimas 8 semanas</small></div>' +
          segmented([{ value: 'volume', label: 'Volumen' }, { value: 'workouts', label: 'Entrenos' }], state.statsWeeklyMetric, 'stats-weekly-metric', 'metric') + '</div>' +
          '<div class="chart-wrap"><canvas id="weekly-chart"></canvas></div>' +
        '</section>' +

        '<section class="card pad">' +
          '<div class="row-between mb-12"><div><h2 class="card-title">Músculos trabajados</h2><small class="muted tiny">Últimos ' + rangeDays + ' días' + (muscleTotal ? ' · ' + muscleTotal + ' series' : '') + '</small></div>' +
          segmented([{ value: '7', label: '7 d' }, { value: '30', label: '30 d' }, { value: '90', label: '90 d' }], String(rangeDays), 'stats-muscle-range', 'range') + '</div>' +
          '<div class="muscle-map-grid"><div class="body-map-wrap">' + bodyMapSvg(muscleMap) + '</div><div class="muscle-map-bars">' + muscleHtml + '</div></div>' +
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
          '<div class="mb-12"><h2 class="card-title">Medallas anuales</h2><small class="muted tiny">Récords personales conquistados cada año</small></div>' +
          badgesHtml +
        '</section>' +

        '<section class="card pad" id="sec-measures">' +
          '<div class="mb-4"><h2 class="card-title">Medidas corporales</h2><small class="muted tiny">Peso, grasa y perímetros</small></div>' +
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
      const metric = state.statsBmMetric || 'weight';
      const field = BODY_FIELDS.find(x => x.key === metric) || BODY_FIELDS[0];
      const entries = data.bodyweight.slice().sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0)
        .filter(b => metric === 'weight' ? Number(b.weight) > 0 : b[metric] != null);
      const pts = entries.slice(-60).map(b => ({ label: fmtDayShort(isoToTs(b.date)), y: round(bmDisp(metric, b[metric]), 2) }));
      const color = metric === 'fat' ? '#F5C451' : metric === 'leanMass' ? '#6EE7D8' : metric === 'weight' ? '#5CA8FF' : ACCENT;
      C.line(bwChart, pts, { color: color, height: 190, emptyText: 'Registra ' + field.label.toLowerCase() + ' para ver la evolución' });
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
    if (state.modal && state.modal.type === 'year-review') {
      const rv = computeYearReview(Number(state.modal.year) || new Date().getFullYear());
      if (!rv.empty) {
        const ringEl = document.getElementById('yr-ring');
        if (ringEl) C.ring(ringEl, rv.activeMonths / 12, { color: ACCENT, height: 172, label: rv.activeMonths + '/12', sub: 'meses activos' });
        const monthsEl = document.getElementById('yr-months');
        if (monthsEl) C.bars(monthsEl, rv.months.map(m => ({ label: m.label, value: m.count })), { color: ACCENT, height: 170 });
        const donutEl = document.getElementById('yr-donut');
        if (donutEl) C.donut(donutEl, rv.muscles.map(m => ({ label: m.name, value: m.count, color: m.color })), { label: fmtInt(rv.sets), sub: 'series', height: 204 });
      }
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

        '<div class="group-label">Hevy</div>' +
        '<div class="card pad hevy-card">' +
          '<div class="install-head"><span class="qt-ic accent">' + icon('sync', 19) + '</span><div><strong>Sincronizar con Hevy</strong><small>' + (hevyKey() ? 'Sincronización en vivo activa con tu clave API.' : 'Sin clave API: usa el puente gratuito del marcador o importa los CSV de Hevy.') + '</small></div></div>' +
          '<div class="section-mini mt-12 mb-6">Sin clave · puente desde hevy.com</div>' +
          '<ol class="hevy-steps">' +
            '<li>Toca <strong>Copiar marcador</strong> abajo.</li>' +
            '<li>Abre la app <strong>Safari</strong> (no el botón de abrir de aquí) y entra en <strong>hevy.com</strong>; ya verás tu cuenta.</li>' +
            '<li>En hevy.com toca <strong>Compartir → Añadir marcador</strong> y guárdalo como «Forge Hevy».</li>' +
            '<li>Abre <strong>Marcadores</strong>, edita «Forge Hevy» y pega el código copiado en la URL. Listo.</li>' +
            '<li><strong>Estando en la página de hevy.com</strong> (viendo tu cuenta, no en Inicio), abre Marcadores y toca «Forge Hevy». Arriba sale el panel: pulsa <strong>Copiar todo</strong>.</li>' +
            '<li>Vuelve a Forge y toca <strong>Pegar de Hevy</strong>. La próxima vez solo necesitas este paso y el anterior.</li>' +
          '</ol>' +
          '<button class="btn btn-outline btn-sm btn-block mt-10" type="button" data-action="hevy-copy-bookmarklet">' + icon('share', 15) + ' Copiar marcador</button>' +
          '<div class="btn-row mt-10"><button class="btn btn-primary grow" type="button" data-action="hevy-paste">' + icon('download', 16) + ' Pegar de Hevy</button>' +
          '<button class="btn btn-outline grow" type="button" data-action="hevy-import-files">' + icon('upload', 16) + ' Importar CSV</button></div>' +
          '<div class="hevy-status" id="hevy-free-status">' + hevyFreeStatusHtml() + '</div>' +
          '<p class="muted tiny mt-8">Cada puente reemplaza los entrenos y medidas que vinieron de Hevy; lo que hayas creado tú en Forge se conserva. Nada se sube a servidores: el marcador lee tu sesión de hevy.com y Forge pega el texto en tu iPhone.</p>' +
          '<details class="hevy-help mt-8"><summary>¿Prefieres exportar desde la app de Hevy?</summary>' +
            '<p class="muted tiny mt-6">En la app de Hevy: Perfil → Ajustes → Exportar e importar datos → Exportar entrenamientos y Exportar medidas. Guarda los CSV en Archivos y pulsa «Importar CSV». Es el único camino para las medidas corporales.</p>' +
            '<div class="form-row mt-8"><button class="btn btn-outline btn-sm grow" type="button" data-action="hevy-import-workouts">' + icon('upload', 15) + ' Entrenamientos</button>' +
            '<button class="btn btn-outline btn-sm grow" type="button" data-action="hevy-import-measurements">' + icon('upload', 15) + ' Medidas</button></div>' +
          '</details>' +

          '<div class="section-mini mt-12 mb-6">Con clave API de Hevy Pro (opcional)</div>' +
          '<label class="field-label" for="hevy-key-input">Clave API de Hevy</label>' +
          '<input class="text-input" id="hevy-key-input" type="password" placeholder="Pega aquí tu clave (hevy.com/settings?developer)" value="' + esc(st.hevy.apiKey || '') + '" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false">' +
          '<div class="btn-row mt-10"><button class="btn btn-primary" type="button" data-action="hevy-save">' + icon('check', 16) + ' Guardar y sincronizar</button>' +
          '<button class="btn btn-outline" type="button" data-action="hevy-test">' + icon('sync', 16) + ' Probar</button></div>' +
          '<div class="set-row-item mt-8"><div><strong>Sincronizar en vivo</strong><small>Al abrir Forge y cada pocos segundos mientras esté abierta.</small></div>' +
            '<button class="toggle ' + (st.hevy.auto !== false ? 'on' : '') + '" type="button" data-action="toggle-hevy-auto" role="switch" aria-checked="' + (st.hevy.auto !== false) + '" aria-label="Sincronizar en vivo"><span></span></button></div>' +
          '<button class="btn btn-outline btn-block mt-8" type="button" data-action="hevy-sync"' + (state.hevyBusy ? ' disabled' : '') + '>' + icon('sync', 16) + ' ' + (state.hevyBusy ? esc(loadPhaseLabel(state.hevyPhase)) : 'Sincronizar ahora') + '</button>' +
          '<div class="hevy-status" id="hevy-status">' + hevyStatusHtml() + '</div>' +
          '<a class="link-btn hevy-link" href="https://hevy.com/settings?developer" target="_blank" rel="noopener">Obtener mi clave API en Hevy →</a>' +
          (hevyKey() ? '<button class="link-btn danger mt-8" type="button" data-action="hevy-clear">Quitar clave y desactivar la sincronización</button>' : '') +
        '</div>' +
        '<input type="file" id="hevy-files" accept=".csv,text/csv,text/plain" multiple hidden>' +
        '<input type="file" id="hevy-workouts-file" accept=".csv,text/csv" hidden>' +
        '<input type="file" id="hevy-measurements-file" accept=".csv,text/csv" hidden>' +

        '<div class="group-label">Herramientas</div>' +
        '<div class="card menu-card">' + menuRow('open-tools', 'calc', 'Calculadoras de entrenamiento', '1RM, discos de la barra y calentamiento') + '</div>' +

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
          '<strong>Forge ' + APP_VERSION + '</strong>' +
          '<span class="pill accent">Edición Fundador</span>' +
          '<p>Todas las funciones están desbloqueadas para siempre. Sin cuentas, sin suscripciones y sin anuncios. Tus datos viven solo en este dispositivo; si conectas Hevy, se copian aquí directamente desde tu cuenta de Hevy.</p>' +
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

  // ---------- Hevy: estado, sincronización en vivo y CSV ----------
  function hevyKey() {
    const h = data.settings && data.settings.hevy;
    return String((h && h.apiKey) || '').trim();
  }
  function relTimeShort(ts) {
    const s = Math.max(0, Math.round((Date.now() - ts) / 1000));
    if (s < 45) return 'hace un momento';
    const m = Math.round(s / 60);
    if (m < 60) return 'hace ' + m + ' min';
    const h = Math.round(m / 60);
    if (h < 24) return 'hace ' + h + ' h';
    return fmtDateMed(ts);
  }
  function hevyFreeStatusHtml() {
    const fl = data.settings.hevy && data.settings.hevy.freeLast;
    if (!fl || !fl.at) return '<span class="hs-dot"></span>Sin importaciones todavía. La primera vez añade el marcador; después son dos toques.';
    const bits = [];
    if (fl.workouts) bits.push(fl.workouts + (fl.workouts === 1 ? ' entreno' : ' entrenos'));
    if (fl.measurements) bits.push(fl.measurements + (fl.measurements === 1 ? ' medida' : ' medidas'));
    return '<span class="hs-dot ok"></span>Última importación ' + esc(relTimeShort(fl.at)) + (bits.length ? ' · ' + bits.join(', ') : '') + (fl.removed ? ' · ' + fl.removed + ' antiguos reemplazados' : '');
  }
  function refreshHevyFreeStatusDom() {
    const el = document.getElementById('hevy-free-status');
    if (el && (state.screen && state.screen.name === 'settings')) el.innerHTML = hevyFreeStatusHtml();
  }
  function importHevyPayload(text) {
    const H = window.ForgeHevy;
    if (!H) throw new Error('La importación no está disponible');
    const kind = H.detectCsvKind(text);
    if (kind === 'workouts') return { kind: kind, res: H.importWorkoutsCsv(text, { replace: true }) };
    if (kind === 'measurements') return { kind: kind, res: H.importMeasurementsCsv(text, { replace: true }) };
    throw new Error('El texto no parece un CSV de Hevy (ni entrenos ni medidas)');
  }
  function finishHevyFreeImport(parts, errors) {
    let workouts = 0, measurements = 0, removed = 0, sets = 0, added = 0, updated = 0, rows = 0;
    parts.forEach(p => {
      if (p.kind === 'workouts') {
        added += p.res.added || 0; updated += p.res.updated || 0; sets += p.res.sets || 0;
        workouts += (p.res.added || 0) + (p.res.updated || 0); removed += p.res.removed || 0;
      } else {
        rows += p.res.rows || 0; measurements += p.res.rows || 0; removed += p.res.removed || 0;
      }
    });
    data.settings.hevy.freeLast = { at: Date.now(), workouts: workouts, measurements: measurements, removed: removed, files: parts.length };
    saveData(true);
    render();
    const bits = [];
    if (workouts) bits.push('Hevy: ' + added + ' nuevos, ' + updated + ' actualizados' + (sets ? ' · ' + sets + ' series' : ''));
    if (measurements) bits.push('Medidas: ' + rows + (rows === 1 ? ' registro' : ' registros'));
    if (removed) bits.push(removed + ' antiguos reemplazados');
    if (errors && errors.length) bits.push(errors[0]);
    toast(bits.join(' · ') || 'Importación terminada');
  }
  function mergeCsvTexts(list) {
    const first = String(list[0] || '').replace(/^\uFEFF/, '');
    let nl = first.search(/\r?\n/);
    if (nl < 0) return first;
    const head = first.slice(0, nl).trim();
    const step = first[nl] === '\r' && first[nl + 1] === '\n' ? 2 : 1;
    let out = first.slice(0, nl + step);
    for (let i = 1; i < list.length; i++) {
      const t = String(list[i] || '').replace(/^\uFEFF/, '');
      nl = t.search(/\r?\n/);
      if (nl < 0) continue;
      if (t.slice(0, nl).trim() !== head) throw new Error('Los CSV tienen columnas distintas');
      const st = t[nl] === '\r' && t[nl + 1] === '\n' ? 2 : 1;
      out += t.slice(nl + st);
      if (!/\n$/.test(out)) out += '\n';
    }
    return out;
  }
  function readTextFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('No se pudo leer ' + (file && file.name ? file.name : 'el archivo')));
      reader.onload = () => resolve({ name: (file && file.name) || 'archivo.csv', text: String(reader.result || '') });
      reader.readAsText(file);
    });
  }
  function handleHevyFiles(fileList) {
    if (!window.ForgeHevy) { toast('La importación no está disponible'); return; }
    const files = Array.prototype.slice.call(fileList || []);
    if (!files.length) return;
    Promise.all(files.map(readTextFile)).then(items => {
      const wTexts = [], mTexts = [], errors = [], parts = [];
      items.forEach(it => {
        try {
          const kind = window.ForgeHevy.detectCsvKind(it.text);
          if (kind === 'workouts') wTexts.push(it.text);
          else if (kind === 'measurements') mTexts.push(it.text);
          else errors.push(it.name + ': no parece un CSV de Hevy');
        } catch (e) { errors.push(it.name + ': ' + ((e && e.message) || 'error al leer')); }
      });
      try {
        if (wTexts.length) parts.push({ kind: 'workouts', res: window.ForgeHevy.importWorkoutsCsv(wTexts.length === 1 ? wTexts[0] : mergeCsvTexts(wTexts), { replace: true }) });
        if (mTexts.length) parts.push({ kind: 'measurements', res: window.ForgeHevy.importMeasurementsCsv(mTexts.length === 1 ? mTexts[0] : mergeCsvTexts(mTexts), { replace: true }) });
      } catch (e) { errors.push((e && e.message) || 'No se pudo importar'); }
      if (parts.length) finishHevyFreeImport(parts, errors);
      else { toast(errors[0] || 'No se pudo importar'); render(); }
    }).catch(err => { toast((err && err.message) || 'No se pudo leer el archivo'); });
  }
  function hevyPasteFromClipboard() {
    if (!window.ForgeHevy) { toast('La importación no está disponible'); return; }
    const openPaste = () => { state.modal = { type: 'pastehevy' }; render(); };
    const use = text => {
      if (!String(text || '').trim()) { openPaste(); return; }
      try {
        const part = importHevyPayload(text);
        state.modal = null;
        finishHevyFreeImport([part], null);
      } catch (err) {
        toast((err && err.message) || 'No se pudo importar el texto');
        openPaste();
      }
    };
    if (navigator.clipboard && navigator.clipboard.readText) {
      navigator.clipboard.readText().then(use).catch(openPaste);
    } else openPaste();
  }
  function copyHevyBookmarklet() {
    if (!window.ForgeHevy) return;
    const code = window.ForgeHevy.bookmarklet();
    const fallback = () => { state.modal = { type: 'copytext', title: 'Marcador para hevy.com', text: code }; render(); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(code).then(() => toast('Marcador copiado. Pégalo como URL de un marcador en Safari.')).catch(fallback);
    } else fallback();
  }
  function hevyStatusHtml() {
    const h = data.settings.hevy || {};
    if (!hevyKey()) return '<span class="hs-dot"></span>Sin clave API: la sincronización en vivo está apagada.';
    if (state.hevyBusy) return '<span class="hs-dot busy"></span>' + esc(loadPhaseLabel(state.hevyPhase));
    if (h.lastError && (!h.lastSyncAt || (h.lastError.at || 0) > h.lastSyncAt)) return '<span class="hs-dot err"></span>' + esc(h.lastError.message || 'Error al sincronizar');
    if (h.lastSyncAt) {
      const r = h.lastResult || {};
      return '<span class="hs-dot ok"></span>En vivo · última sync ' + esc(relTimeShort(h.lastSyncAt)) + (r.workouts != null ? ' · ' + r.workouts + ' entrenos, ' + (r.routines != null ? r.routines : 0) + ' rutinas, ' + (r.measurements != null ? r.measurements : 0) + ' medidas' : '');
    }
    if (h.auto === false) return '<span class="hs-dot"></span>Clave guardada. Sincronización en vivo desactivada.';
    return '<span class="hs-dot"></span>Clave guardada. Pulsa «Guardar y sincronizar».';
  }
  function refreshHevyStatusDom() {
    const el = document.getElementById('hevy-status');
    if (el && (state.screen && state.screen.name === 'settings')) el.innerHTML = hevyStatusHtml();
  }
  function canAutoRender() {
    if (state.modal) return false;
    if (state.activeOpen && data.activeWorkout) return false;
    if (state.screen && (state.screen.name === 'routine-edit' || state.screen.name === 'tools')) return false;
    if (state.picker) return false;
    return true;
  }
  function setHevyBusyDom() {
    if (!(state.screen && state.screen.name === 'settings')) return;
    const btn = document.querySelector('[data-action="hevy-sync"]');
    if (btn) btn.innerHTML = icon('sync', 16) + ' ' + (state.hevyBusy ? esc(loadPhaseLabel(state.hevyPhase)) : 'Sincronizar ahora');
    refreshHevyStatusDom();
  }
  function hevySyncNow() {
    if (!window.ForgeHevy) { toast('La sincronización con Hevy no está disponible'); return; }
    const key = hevyKey();
    if (!key) {
      toast('Pega tu clave API de Hevy');
      const el = $('#hevy-key-input');
      if (el) el.focus();
      return;
    }
    if (window.ForgeHevy.isSyncing()) { toast('Ya hay una sincronización en curso'); return; }
    state.hevyBusy = true;
    state.hevyPhase = 'auth';
    setHevyBusyDom();
    window.ForgeHevy.sync({
      key: key,
      onProgress: p => {
        state.hevyPhase = p && p.phase ? p.phase : state.hevyPhase;
        setHevyBusyDom();
      }
    }).catch(() => { /* syncFinished ya muestra el error */ });
  }
  function hevySaveKey() {
    const el = $('#hevy-key-input');
    const key = String(el ? el.value : hevyKey()).trim();
    data.settings.hevy.apiKey = key;
    if (!key) { saveData(true); toast('Pega tu clave API de Hevy'); if (el) el.focus(); return; }
    saveData(true);
    hevySyncNow();
  }
  function hevyTestKey() {
    if (!window.ForgeHevy) { toast('La sincronización con Hevy no está disponible'); return; }
    const el = $('#hevy-key-input');
    const key = String(el ? el.value : hevyKey()).trim();
    if (!key) { toast('Pega tu clave API de Hevy'); if (el) el.focus(); return; }
    toast('Comprobando clave…');
    window.ForgeHevy.testKey(key).then(count => {
      toast('Clave válida · ' + count + (count === 1 ? ' entrenamiento' : ' entrenamientos') + ' en Hevy');
    }).catch(err => {
      toast((err && err.message) || 'La clave no es válida');
    });
  }
  function toggleHevyAuto() {
    data.settings.hevy.auto = data.settings.hevy.auto === false;
    saveData(true);
    render();
    if (data.settings.hevy.auto && hevyKey() && window.ForgeHevy) window.ForgeHevy.kick();
  }
  function hevyClearKey() {
    state.modal = {
      type: 'confirm', title: 'Quitar clave de Hevy',
      message: 'Se borrará la clave API de este dispositivo y se detendrá la sincronización en vivo. Tus entrenamientos ya copiados en Forge se conservan.',
      confirmLabel: 'Quitar clave', danger: true,
      action: () => {
        data.settings.hevy.apiKey = '';
        data.settings.hevy.lastError = null;
        state.modal = null;
        saveData(true);
        render();
        toast('Clave eliminada');
      }
    };
    render();
  }
  function handleHevyCsvFile(kind, file) {
    if (!file) return;
    handleHevyFiles([file]);
  }
  function syncFinished(res, err) {
    state.hevyBusy = false;
    state.hevyPhase = null;
    if (res) {
      const live = !!res.live;
      if (live) {
        if (res.changed) {
          const parts = [];
          if (res.added) parts.push(res.added + (res.added === 1 ? ' nuevo' : ' nuevos'));
          if (res.updated) parts.push(res.updated + (res.updated === 1 ? ' actualizado' : ' actualizados'));
          if (res.removed) parts.push(res.removed + (res.removed === 1 ? ' eliminado' : ' eliminados'));
          if (parts.length) toast('Hevy en vivo: ' + parts.join(', '));
        }
      } else {
        const bits = [];
        if (res.added) bits.push(res.added + ' nuevos');
        if (res.updated) bits.push(res.updated + ' actualizados');
        if (res.removed) bits.push(res.removed + ' eliminados');
        let msg = 'Hevy: ' + res.workouts + (res.workouts === 1 ? ' entreno' : ' entrenos') + (bits.length ? ' (' + bits.join(', ') + ')' : '') + ' · ' + res.routines + (res.routines === 1 ? ' rutina' : ' rutinas') + ' · ' + res.measurements + ' medidas';
        if (res.createdExercises) msg += ' · ' + res.createdExercises + ' ejercicios nuevos';
        toast(msg);
      }
      if (canAutoRender()) render(); else refreshHevyStatusDom();
    } else if (err) {
      const code = (err && err.code) || 'error';
      const silent = !!(err && err.quiet) && (code === 'network' || code === 'rate' || code === 'server');
      if (!silent) toast((err && err.message) || 'No se pudo sincronizar con Hevy');
      if (state.screen && state.screen.name === 'settings') render(); else refreshHevyStatusDom();
    }
  }
  function updateHevyProgressDom() {
    if (state.screen && state.screen.name === 'settings') setHevyBusyDom();
  }

  // ---------- Calculadoras ----------
  const KG_PLATES = [25, 20, 15, 10, 5, 2.5, 1.25];
  const LB_PLATES = [45, 35, 25, 10, 5, 2.5];
  function renderTools() {
    const u = unit();
    return '<div class="screen">' +
      '<header class="top-bar sub-bar"><button class="icon-btn" data-action="screen-back" aria-label="Volver">' + icon('back', 22) + '</button><div class="sub-title">Calculadoras</div><span class="w-40"></span></header>' +
      '<main class="content">' +
        '<section class="card pad tool-card">' +
          '<h2 class="card-title">1RM estimado</h2><small class="muted tiny">Fórmula de Epley · peso × (1 + reps ÷ 30)</small>' +
          '<div class="form-row mt-12">' +
            '<label class="mini-field grow"><span>Peso (' + u + ')</span><input class="text-input" type="text" inputmode="decimal" data-calc="rm-weight" placeholder="Ej. ' + (u === 'kg' ? '80' : '175') + '" autocomplete="off"></label>' +
            '<label class="mini-field grow"><span>Repeticiones</span><input class="text-input" type="text" inputmode="numeric" data-calc="rm-reps" placeholder="Ej. 5" autocomplete="off"></label>' +
          '</div>' +
          '<div class="calc-out" id="calc-1rm-out"><span class="muted small-text">Escribe el peso y las reps para estimar tu 1RM.</span></div>' +
        '</section>' +
        '<section class="card pad tool-card">' +
          '<h2 class="card-title">Discos de la barra</h2><small class="muted tiny">Qué discos cargar por lado para tu peso objetivo</small>' +
          '<div class="form-row mt-12">' +
            '<label class="mini-field grow"><span>Peso objetivo (' + u + ')</span><input class="text-input" type="text" inputmode="decimal" data-calc="pl-weight" placeholder="Ej. ' + (u === 'kg' ? '100' : '225') + '" autocomplete="off"></label>' +
            '<label class="mini-field grow"><span>Barra (' + u + ')</span><input class="text-input" type="text" inputmode="decimal" data-calc="pl-bar" value="' + (u === 'kg' ? '20' : '45') + '" autocomplete="off"></label>' +
          '</div>' +
          '<div class="calc-out" id="calc-plates-out"><span class="muted small-text">Escribe el peso objetivo.</span></div>' +
        '</section>' +
        '<section class="card pad tool-card">' +
          '<h2 class="card-title">Calentamiento</h2><small class="muted tiny">Series de aproximación antes de tu serie de trabajo</small>' +
          '<div class="form-row mt-12">' +
            '<label class="mini-field grow"><span>Peso de trabajo (' + u + ')</span><input class="text-input" type="text" inputmode="decimal" data-calc="wu-weight" placeholder="Ej. ' + (u === 'kg' ? '80' : '175') + '" autocomplete="off"></label>' +
            '<label class="mini-field grow"><span>Reps objetivo</span><input class="text-input" type="text" inputmode="numeric" data-calc="wu-reps" placeholder="5" autocomplete="off"></label>' +
          '</div>' +
          '<div class="calc-out" id="calc-warmup-out"><span class="muted small-text">Escribe tu peso de trabajo para ver las aproximaciones.</span></div>' +
        '</section>' +
      '</main>' +
    '</div>';
  }
  function calcPlates(target, bar) {
    const plates = unit() === 'lb' ? LB_PLATES : KG_PLATES;
    let perSide = (target - bar) / 2;
    if (!(perSide > 0.001)) return null;
    const used = [];
    let left = perSide;
    plates.forEach(p => {
      let n = 0;
      while (left >= p - 0.001 && n < 10) { used.push(p); left -= p; n++; }
    });
    return { used: used, perSide: perSide, remainder: left };
  }
  function platesResultHtml(target, bar) {
    if (!(target > 0) || !(bar >= 0)) return '<span class="muted small-text">Escribe el peso objetivo.</span>';
    const r = calcPlates(target, bar);
    if (!r) return '<span class="muted small-text">El peso objetivo debe superar el de la barra (' + fmtNum(bar, 1) + ' ' + unit() + ').</span>';
    if (!r.used.length) return '<span class="muted small-text">Solo la barra: ' + fmtNum(bar, 1) + ' ' + unit() + '.</span>';
    const groups = {};
    r.used.forEach(p => { groups[p] = (groups[p] || 0) + 1; });
    const list = Object.keys(groups).map(Number).sort((a, b) => b - a).map(p => '<span class="plate-pill">' + groups[p] + ' × ' + fmtNum(p, 2) + ' ' + unit() + '</span>').join('');
    const load = r.used.reduce((a, p) => a + p, 0) * 2 + bar;
    const barVis = '<div class="plate-bar">' + r.used.slice().sort((a, b) => b - a).map(p => '<i style="height:' + Math.round(14 + (p / 25) * 26) + 'px;width:' + Math.round(5 + (p / 25) * 5) + 'px"></i>').join('') + '<b></b>' + r.used.slice().sort((a, b) => a - b).map(p => '<i style="height:' + Math.round(14 + (p / 25) * 26) + 'px;width:' + Math.round(5 + (p / 25) * 5) + 'px"></i>').join('') + '</div>';
    return barVis + '<div class="plate-pills">' + list + '</div>' +
      '<div class="muted tiny mt-6">Por lado: ' + fmtNum(r.perSide, 2) + ' ' + unit() + ' · Peso total con barra: <strong>' + fmtNum(load, 2) + ' ' + unit() + '</strong>' +
      (r.remainder > 0.01 ? ' · Faltan ' + fmtNum(r.remainder * 2, 2) + ' ' + unit() + ' sin disco disponible' : '') + '</div>';
  }
  function warmupResultHtml(weight, reps) {
    if (!(weight > 0)) return '<span class="muted small-text">Escribe tu peso de trabajo para ver las aproximaciones.</span>';
    const step = unit() === 'lb' ? 5 : 2.5;
    const roundTo = v => Math.max(step, Math.round(v / step) * step);
    const rows = [
      { pct: 0.4, reps: 8, label: '40 %' },
      { pct: 0.6, reps: 5, label: '60 %' },
      { pct: 0.8, reps: 3, label: '80 %' },
      { pct: 1, reps: Math.max(1, Math.min(20, Number(reps) || 5)), label: 'Trabajo' }
    ];
    return '<div class="warmup-list">' + rows.map(r => {
      const w = r.pct === 1 ? weight : roundTo(weight * r.pct);
      return '<div class="warmup-row"><span>' + r.label + '</span><strong>' + fmtNum(w, 2) + ' ' + unit() + '</strong><small>× ' + r.reps + ' reps</small></div>';
    }).join('') + '</div><div class="muted tiny mt-6">Redondeado al disco más cercano (' + fmtNum(step, 2) + ' ' + unit() + '). Descansa 1–2 min entre aproximaciones.</div>';
  }
  function updateCalcs() {
    const rmW = document.querySelector('[data-calc="rm-weight"]');
    if (rmW) {
      const w = parseNum(rmW.value), reps = parseNum((document.querySelector('[data-calc="rm-reps"]') || {}).value);
      const out = document.getElementById('calc-1rm-out');
      if (out) {
        if (!(w > 0) || !(reps > 0)) out.innerHTML = '<span class="muted small-text">Escribe el peso y las reps para estimar tu 1RM.</span>';
        else {
          const r = Math.round(reps), est = r === 1 ? w : w * (1 + r / 30);
          const pcts = [95, 90, 85, 80, 75].map(p => '<div><small>' + p + ' %</small><strong>' + fmtNum(est * p / 100, 1) + ' ' + unit() + '</strong></div>').join('');
          out.innerHTML = '<div class="calc-big"><small>1RM estimado</small><strong>' + fmtNum(est, 1) + ' ' + unit() + '</strong></div><div class="pct-grid">' + pcts + '</div>';
        }
      }
    }
    const plW = document.querySelector('[data-calc="pl-weight"]');
    if (plW && document.getElementById('calc-plates-out')) {
      const target = parseNum(plW.value);
      const bar = parseNum((document.querySelector('[data-calc="pl-bar"]') || {}).value);
      document.getElementById('calc-plates-out').innerHTML = platesResultHtml(target, bar == null ? 0 : bar);
    }
    const wuW = document.querySelector('[data-calc="wu-weight"]');
    if (wuW && document.getElementById('calc-warmup-out')) {
      const w = parseNum(wuW.value);
      const reps = parseNum((document.querySelector('[data-calc="wu-reps"]') || {}).value);
      document.getElementById('calc-warmup-out').innerHTML = warmupResultHtml(w, reps);
    }
  }

  // ---------- Compartir ----------
  function shareText(title, text) {
    if (navigator.share) {
      navigator.share({ title: title, text: text }).then(() => { toast('Compartido'); }).catch(err => {
        if (err && err.name === 'AbortError') return;
        copyToClipboard(text);
      });
      return;
    }
    copyToClipboard(text);
  }
  function copyToClipboard(text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => toast('Copiado al portapapeles')).catch(() => fallbackCopy(text));
        return;
      }
    } catch (e) { /* usa el fallback */ }
    fallbackCopy(text);
  }
  function fallbackCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy'); document.body.removeChild(ta);
      toast('Copiado al portapapeles');
    } catch (e) { toast('No se pudo copiar'); }
  }
  function shareRoutine(id) {
    const r = data.routines.find(x => x.id === id);
    if (!r) return;
    const lines = ['Rutina: ' + r.name];
    const f = r.folderId ? folderById(r.folderId) : null;
    if (f) lines.push('Carpeta: ' + f.title);
    if (r.notes) lines.push(r.notes);
    lines.push('');
    r.exercises.forEach((re, i) => {
      const ex = getExercise(re.exerciseId);
      let target = re.sets + ' × ' + re.reps;
      if (Array.isArray(re.hevySets) && re.hevySets.length) {
        target = re.hevySets.map(s => (s.weightKg ? fmtWeight(s.weightKg, false, 1) + unit() + ' × ' : '') + (s.minReps != null && s.maxReps != null && s.minReps !== s.maxReps ? s.minReps + '-' + s.maxReps : s.reps)).join(', ');
      }
      lines.push((i + 1) + '. ' + ex.name + ' — ' + target + (re.notes ? ' (' + re.notes + ')' : ''));
    });
    lines.push('', 'Hecho con Forge');
    shareText(r.name, lines.join('\n'));
  }
  function shareWorkout(id) {
    const w = data.workouts.find(x => x.id === id);
    if (!w) return;
    const lines = [w.name + ' · ' + fmtDateLong(w.startedAt), fmtDurationLong(workoutDuration(w)) + ' · ' + fmtVolume(workoutVolumeKg(w), true, 0)];
    if (w.description) lines.push(w.description);
    lines.push('');
    w.exercises.forEach(ex0 => {
      const ex = getExercise(ex0.exerciseId);
      lines.push(ex.name);
      if (ex0.notes) lines.push('  Nota: ' + ex0.notes);
      (ex0.sets || []).forEach((s, i) => {
        const bits = [fmtWeight(s.weight, true, 1) + ' × ' + s.reps];
        if (s.rpe) bits.push('RPE ' + s.rpe);
        if (s.duration) bits.push(fmtSetDuration(s.duration));
        if (s.distance) bits.push(fmtDistance(s.distance));
        if (s.type && s.type !== 'normal') bits.push(setTypeLabel(s.type));
        lines.push('  ' + (i + 1) + '. ' + bits.join(' · '));
      });
    });
    lines.push('', 'Hecho con Forge');
    shareText(w.name, lines.join('\n'));
  }

  // ---------- Editar entrenamiento del historial ----------
  function openEditWorkout(id) {
    const w = data.workouts.find(x => x.id === id);
    if (!w) return;
    state.weDraft = {
      workoutId: id,
      draft: {
        name: w.name, description: w.description || '', startedAt: w.startedAt, finishedAt: w.finishedAt,
        exercises: (w.exercises || []).map(ex => ({
          exerciseId: ex.exerciseId, notes: ex.notes || '', supersetId: ex.supersetId != null ? ex.supersetId : null,
          sets: (ex.sets || []).map(s => ({
            weight: Number(s.weight) || 0, reps: Number(s.reps) || 0, type: s.type || 'normal',
            rpe: s.rpe != null ? s.rpe : null, duration: s.duration || null, distance: s.distance || null
          }))
        }))
      }
    };
    state.modal = { type: 'workout-edit' };
    render();
  }
  function saveWorkoutEdit() {
    const we = state.weDraft;
    if (!we) return;
    const w = data.workouts.find(x => x.id === we.workoutId);
    if (!w) { state.weDraft = null; state.modal = null; render(); return; }
    const d = we.draft;
    const name = String(d.name || '').trim().replace(/\s+/g, ' ') || 'Entrenamiento';
    const exercises = [];
    d.exercises.forEach(ex => {
      const sets = (ex.sets || []).filter(s => Number(s.reps) > 0 || Number(s.duration) > 0).map(s => {
        const o = { weight: Math.max(0, Number(s.weight) || 0), reps: Math.max(0, Math.round(Number(s.reps) || 0)), done: true, type: normSetType(s.type) };
        const rpe = normRpe(s.rpe);
        if (rpe != null) o.rpe = rpe;
        if (Number(s.duration) > 0) o.duration = Math.round(Number(s.duration));
        if (Number(s.distance) > 0) o.distance = Math.round(Number(s.distance));
        return o;
      });
      if (sets.length) {
        const item = { exerciseId: ex.exerciseId, notes: String(ex.notes || '').slice(0, 240), sets: sets };
        if (ex.supersetId != null && ex.supersetId !== '') item.supersetId = Number(ex.supersetId);
        exercises.push(item);
      }
    });
    if (!exercises.length) { toast('Deja al menos una serie con repeticiones'); return; }
    w.name = name.slice(0, 80);
    w.description = String(d.description || '').slice(0, 600);
    if (d.startedAt && d.startedAt > 0) w.startedAt = d.startedAt;
    if (d.finishedAt && d.finishedAt > w.startedAt) w.finishedAt = d.finishedAt;
    else if (!(w.finishedAt > w.startedAt)) w.finishedAt = w.startedAt + 3600000;
    w.exercises = exercises;
    w.updatedLocallyAt = Date.now();
    data.workouts.sort((a, b) => b.startedAt - a.startedAt);
    state.weDraft = null;
    state.modal = { type: 'workout', workoutId: w.id };
    saveData(true);
    render();
    toast('Entrenamiento actualizado');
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
    const f = state.routineFolder;
    state.screen = { name: 'routine-edit', isNew: true, draft: { id: uid('r'), name: '', notes: '', folderId: f && f !== 'all' && f !== 'none' && folderById(f) ? f : null, exercises: [] } };
    state.modal = null;
    render();
  }
  function openEditRoutine(id) {
    const r = data.routines.find(x => x.id === id);
    if (!r) return;
    state.screen = {
      name: 'routine-edit', isNew: false,
      draft: {
        id: r.id, name: r.name, notes: r.notes || '', folderId: r.folderId || null,
        exercises: r.exercises.map(re => ({ id: uid('re'), exerciseId: re.exerciseId, sets: re.sets, reps: re.reps, notes: re.notes || '', supersetId: re.supersetId != null ? re.supersetId : null, hevySets: re.hevySets }))
      }
    };
    state.modal = null;
    render();
  }
  function openNewFolderModal() {
    const s = state.screen;
    if (!s || s.name !== 'routine-edit') return;
    state.modal = {
      type: 'input', title: 'Nueva carpeta', subtitle: 'Agrupa tus rutinas por tipo o día', label: 'Nombre de la carpeta',
      value: '', placeholder: 'Ej. Push / Pull / Pierna', maxlength: 40, confirmLabel: 'Crear carpeta',
      onSubmit: (val) => {
        const title = val.trim().replace(/\s+/g, ' ');
        if (!title) { toast('Escribe un nombre para la carpeta'); return; }
        if (!Array.isArray(data.routineFolders)) data.routineFolders = [];
        const maxIdx = data.routineFolders.reduce((a, f) => Math.max(a, Number(f.index) || 0), -1);
        const f = { id: uid('rf'), hevyId: null, title: title.slice(0, 50), index: maxIdx + 1 };
        data.routineFolders.push(f);
        if (state.screen && state.screen.name === 'routine-edit') state.screen.draft.folderId = f.id;
        state.modal = null;
        saveData(true);
        render();
        toast('Carpeta creada');
      }
    };
    render();
  }
  function requestDeleteFolder(id) {
    const f = folderById(id);
    if (!f) return;
    if (f.hevyId) { toast('Las carpetas de Hevy se gestionan desde la app de Hevy'); return; }
    state.modal = {
      type: 'confirm', title: 'Eliminar carpeta',
      message: 'Se eliminará la carpeta «' + f.title + '». Las rutinas que contiene se conservan en «Sin carpeta».',
      confirmLabel: 'Eliminar', danger: true,
      action: () => {
        data.routines.forEach(r => { if (r.folderId === id) r.folderId = null; });
        data.routineFolders = data.routineFolders.filter(x => x.id !== id);
        if (state.routineFolder === id) state.routineFolder = 'all';
        state.modal = null;
        saveData(true);
        render();
        toast('Carpeta eliminada');
      }
    };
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
    const notesEl = document.getElementById('routine-notes');
    if (notesEl) s.draft.notes = notesEl.value.slice(0, 600);
    const folderEl = document.getElementById('routine-folder');
    if (folderEl) s.draft.folderId = folderEl.value && folderById(folderEl.value) ? folderEl.value : null;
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
    const prev = idx >= 0 ? data.routines[idx] : null;
    const clean = {
      id: s.draft.id, name: name.slice(0, 40),
      createdAt: prev ? (prev.createdAt || Date.now()) : Date.now(),
      notes: String(s.draft.notes || '').trim().slice(0, 600),
      folderId: s.draft.folderId && folderById(s.draft.folderId) ? s.draft.folderId : null,
      exercises: s.draft.exercises.map(re => {
        const item = { exerciseId: re.exerciseId, sets: clamp(parseInt(re.sets, 10) || 3, 1, 20), reps: clamp(parseInt(re.reps, 10) || 10, 1, 100) };
        if (re.notes) item.notes = String(re.notes).slice(0, 240);
        if (re.supersetId != null && re.supersetId !== '') item.supersetId = Number(re.supersetId);
        if (Array.isArray(re.hevySets)) item.hevySets = re.hevySets;
        return item;
      })
    };
    if (prev) {
      if (prev.hevyId) clean.hevyId = prev.hevyId;
      if (prev.source) clean.source = prev.source;
      if (prev.updatedAt) clean.updatedAt = prev.updatedAt;
    }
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

  // ---------- Medidas corporales ----------
  function openBodyweightModal() { state.modal = { type: 'bodyweight' }; render(); }
  function submitBodyweight() {
    const form = document.getElementById('modal-form');
    if (!form) return;
    const wEl = document.getElementById('bm-weight');
    const dEl = document.getElementById('bm-date');
    const date = dEl && /^\d{4}-\d{2}-\d{2}$/.test(dEl.value) ? dEl.value : todayIso();
    const editing = state.modal && state.modal.editId ? data.bodyweight.find(b => b.id === state.modal.editId) : null;
    const sameDate = data.bodyweight.find(b => b.date === date && (!editing || b.id !== editing.id));
    const base = editing || sameDate;
    const entry = base ? Object.assign({}, base) : { id: uid('bw'), date: date, weight: 0 };
    entry.date = date;
    let touched = false;
    for (let i = 0; i < BODY_FIELDS.length; i++) {
      const f = BODY_FIELDS[i];
      const el = document.getElementById('bm-' + f.key);
      if (!el) continue;
      const raw = String(el.value || '').trim();
      if (raw === '') {
        if (f.key === 'weight') { if (entry.weight) touched = true; entry.weight = 0; }
        else if (entry[f.key] != null) { delete entry[f.key]; touched = true; }
        continue;
      }
      const v = parseNum(raw);
      if (v == null || v < 0) {
        toast(f.label + ': valor no válido');
        el.focus();
        return;
      }
      if (f.key === 'weight') {
        if (v <= 0 || v > 700) { toast('Ingresa un peso válido'); el.focus(); return; }
        entry.weight = round(bmStore('weight', v), 4); touched = true;
      } else if (f.kind === 'pct') {
        if (v > 80) { toast('% de grasa no válido'); el.focus(); return; }
        entry[f.key] = round(v, 2); touched = true;
      } else {
        entry[f.key] = round(bmStore(f.key, v), 4); touched = true;
      }
    }
    if (!touched && !base) { toast('Rellena al menos una medida'); const el = document.getElementById('bm-weight'); if (el) el.focus(); return; }
    if (!bmHasAny(entry) || !((Number(entry.weight) || 0) > 0)) delete entry.weight;
    // Reemplaza la entrada editada o la del mismo día; elimina duplicados de esa fecha.
    data.bodyweight = data.bodyweight.filter(b => b.date !== date && (!editing || b.id !== editing.id));
    if (bmHasAny(entry)) data.bodyweight.push(entry);
    data.bodyweight.sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
    saveData(true);
    state.modal = null;
    render();
    toast(bmHasAny(entry) ? 'Medidas guardadas' : 'Registro eliminado');
  }
  function deleteBodyweight(id) {
    data.bodyweight = data.bodyweight.filter(b => b.id !== id);
    saveData(true);
    if (state.modal && state.modal.type === 'bodyweight') state.modal = { type: 'bodyweight' };
    render();
    toast('Registro eliminado');
  }
  function bmSummaryText(b) {
    const parts = [];
    if (b.weight > 0) parts.push(bmFmt('weight', b.weight, 1));
    if (b.fat != null) parts.push(bmFmt('fat', b.fat, 1));
    if (b.leanMass != null) parts.push('magra ' + bmFmt('leanMass', b.leanMass, 1));
    if (b.waist != null) parts.push('cintura ' + bmFmt('waist', b.waist, 1));
    if (b.chest != null) parts.push('pecho ' + bmFmt('chest', b.chest, 1));
    if (b.leftBicep != null) parts.push('bíceps ' + bmFmt('leftBicep', b.leftBicep, 1));
    return parts.join(' · ');
  }

  // ---------- Mapa muscular y récords anuales ----------
  const BODY_MAP_REGIONS = {
    chest: [{ x: 78, y: 58, w: 44, h: 42, r: 12 }],
    back: [{ x: 64, y: 60, w: 72, h: 42, r: 12 }],
    shoulders: [{ x: 52, y: 58, w: 24, h: 18, r: 9 }, { x: 124, y: 58, w: 24, h: 18, r: 9 }],
    biceps: [{ x: 44, y: 82, w: 16, h: 38, r: 8 }, { x: 140, y: 82, w: 16, h: 38, r: 8 }],
    triceps: [{ x: 40, y: 82, w: 10, h: 38, r: 5 }, { x: 150, y: 82, w: 10, h: 38, r: 5 }],
    forearms: [{ x: 40, y: 124, w: 14, h: 40, r: 7 }, { x: 146, y: 124, w: 14, h: 40, r: 7 }],
    core: [{ x: 82, y: 104, w: 36, h: 46, r: 10 }],
    glutes: [{ x: 82, y: 154, w: 36, h: 12, r: 6 }],
    quads: [{ x: 80, y: 168, w: 18, h: 62, r: 9 }, { x: 102, y: 168, w: 18, h: 62, r: 9 }],
    hamstrings: [{ x: 78, y: 170, w: 22, h: 60, r: 9 }, { x: 100, y: 170, w: 22, h: 60, r: 9 }],
    calves: [{ x: 82, y: 234, w: 15, h: 44, r: 7 }, { x: 103, y: 234, w: 15, h: 44, r: 7 }]
  };
  // Orden de dibujo: los grupos grandes al fondo, los que se ven de frente encima.
  const BODY_MAP_ORDER = ['hamstrings', 'back', 'glutes', 'triceps', 'forearms', 'biceps', 'core', 'shoulders', 'chest', 'quads', 'calves'];
  function bodyMapSvg(map) {
    const counts = {};
    let max = 0;
    Object.keys(map || {}).forEach(k => { const c = map[k].count || 0; counts[k] = c; if (c > max) max = c; });
    const region = (id, attr, dim) => {
      const c = counts[id] || 0;
      const m = getMuscle(id);
      const fill = c > 0 ? hexToRgba(m.color, (0.2 + 0.75 * (c / Math.max(1, max))) * (dim ? 0.5 : 1)) : (dim ? '#1C1C27' : '#22222E');
      const stroke = c > 0 ? hexToRgba(m.color, 0.85) : 'rgba(255,255,255,0.08)';
      return '<rect data-region="' + id + '" class="bm-region" x="' + attr.x + '" y="' + attr.y + '" width="' + attr.w + '" height="' + attr.h + '" rx="' + attr.r + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1"><title>' + esc(m.name) + (c ? ': ' + c + ' series' : ': sin series') + '</title></rect>';
    };
    let svg = '<svg class="body-map" viewBox="0 0 200 296" role="img" aria-label="Mapa muscular de los últimos días">';
    svg += '<circle cx="100" cy="24" r="17" fill="#2A2A38" stroke="rgba(255,255,255,0.08)"/>';
    svg += '<rect x="92" y="42" width="16" height="10" rx="5" fill="#2A2A38"/>';
    const drawn = {};
    BODY_MAP_ORDER.forEach(id => {
      (BODY_MAP_REGIONS[id] || []).forEach(attr => { svg += region(id, attr, false); });
    });
    svg += '</svg>';
    return svg;
  }
  function bodyMapData(rangeDays) {
    const rows = muscleSetsSince(Date.now() - rangeDays * 86400000);
    const map = {};
    rows.forEach(r => { map[r.id] = { count: r.count, name: r.name, color: r.color }; });
    return map;
  }
  function yearlyPRBadges() {
    const asc = data.workouts.slice().sort((a, b) => a.startedAt - b.startedAt);
    const bucket = {};
    for (let i = 0; i < asc.length; i++) {
      const w = asc[i];
      const prs = computePRsForWorkout(w, asc.slice(0, i));
      if (!prs.length) continue;
      const y = new Date(w.startedAt).getFullYear();
      const b = bucket[y] || (bucket[y] = { year: y, count: 0, exercises: {} });
      b.count += prs.length;
      prs.forEach(p => { b.exercises[p.exerciseId] = (b.exercises[p.exerciseId] || 0) + 1; });
    }
    return Object.keys(bucket).map(Number).sort((a, b) => b - a).map(y => {
      const b = bucket[y];
      const topId = Object.keys(b.exercises).sort((x, z) => b.exercises[z] - b.exercises[x])[0];
      return { year: y, count: b.count, topExercise: topId ? getExercise(topId).name : '' };
    });
  }

  // ---------- Resumen del año (Year in Review) ----------
  const YEAR_MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const YEAR_MONTH_LETTERS = ['E', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
  const YEAR_WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

  function yearReviewYears() {
    const set = {};
    set[new Date().getFullYear()] = true;
    data.workouts.forEach(w => { set[new Date(w.startedAt).getFullYear()] = true; });
    return Object.keys(set).map(Number).sort((a, b) => b - a);
  }
  function yearReviewDefaultYear() {
    const cur = new Date().getFullYear();
    if (data.workouts.some(w => new Date(w.startedAt).getFullYear() === cur)) return cur;
    const years = yearReviewYears();
    for (let i = 0; i < years.length; i++) {
      const y = years[i];
      if (y !== cur && data.workouts.some(w => new Date(w.startedAt).getFullYear() === y)) return y;
    }
    return cur;
  }
  function computeYearReview(year) {
    const y = Number(year) || new Date().getFullYear();
    const start = new Date(y, 0, 1, 0, 0, 0, 0).getTime();
    const end = new Date(y + 1, 0, 1, 0, 0, 0, 0).getTime();
    const ws = data.workouts.filter(w => w.startedAt >= start && w.startedAt < end).sort((a, b) => a.startedAt - b.startedAt);
    const out = { year: y, empty: !ws.length, workouts: ws };
    if (!ws.length) return out;
    let volumeKg = 0, durationMs = 0, sets = 0, reps = 0;
    const months = YEAR_MONTH_LETTERS.map((letter, i) => ({ month: i, label: letter, name: YEAR_MONTHS[i], count: 0, volumeKg: 0 }));
    const weekdays = [0, 0, 0, 0, 0, 0, 0];
    const days = {};
    const exMap = {};
    const muscleMap = {};
    let heaviest = null, best1rm = null, bestWorkout = null, longest = null;
    ws.forEach(w => {
      const d = new Date(w.startedAt);
      const vol = workoutVolumeKg(w);
      const dur = workoutDuration(w);
      const wSets = workoutSetsCount(w);
      volumeKg += vol; durationMs += dur; sets += wSets;
      months[d.getMonth()].count++; months[d.getMonth()].volumeKg += vol;
      weekdays[d.getDay()]++;
      days[dayKey(w.startedAt)] = true;
      if (!bestWorkout || vol > bestWorkout.volumeKg) bestWorkout = { id: w.id, name: w.name, volumeKg: vol, sets: wSets, ts: w.startedAt };
      if (!longest || dur > longest.durationMs) longest = { id: w.id, name: w.name, durationMs: dur, ts: w.startedAt };
      (w.exercises || []).forEach(ex => {
        const def = getExercise(ex.exerciseId);
        const mu = getMuscle(def.muscle);
        const wsets = workingSets(ex);
        if (!wsets.length) return;
        const e = exMap[ex.exerciseId] || (exMap[ex.exerciseId] = { id: ex.exerciseId, name: def.name, muscle: mu, sets: 0, volumeKg: 0, sessions: 0, maxWeight: 0 });
        e.sessions++;
        muscleMap[mu.id] = (muscleMap[mu.id] || 0) + wsets.length;
        wsets.forEach(s => {
          e.sets++;
          reps += Number(s.reps) || 0;
          e.volumeKg += setVolumeKg(s);
          if (s.weight > e.maxWeight) e.maxWeight = s.weight;
          if (s.weight > 0 && (!heaviest || s.weight > heaviest.weight || (s.weight === heaviest.weight && s.reps > heaviest.reps))) {
            heaviest = { weight: s.weight, reps: s.reps, exerciseId: ex.exerciseId, ts: w.startedAt };
          }
          const est = e1rm(s.weight, s.reps);
          if (est > 0 && (!best1rm || est > best1rm.value)) best1rm = { value: est, weight: s.weight, reps: s.reps, exerciseId: ex.exerciseId, ts: w.startedAt };
        });
      });
    });
    const topExercises = Object.keys(exMap).map(k => exMap[k]).sort((a, b) => b.sets - a.sets || b.sessions - a.sessions || b.volumeKg - a.volumeKg);
    const muscles = Object.keys(muscleMap).map(id => ({ id: id, name: getMuscle(id).name, color: getMuscle(id).color, count: muscleMap[id] })).sort((a, b) => b.count - a.count);
    const muscleTotal = muscles.reduce((a, m) => a + m.count, 0);
    const activeMonths = months.filter(m => m.count > 0).length;
    const bestMonth = months.reduce((a, b) => b.count > a.count ? b : a, months[0]);
    const favDayIdx = weekdays.indexOf(Math.max.apply(null, weekdays));
    const activeDays = Object.keys(days).length;
    const avgDur = durationMs / ws.length;
    const now = Date.now();
    const weeksElapsed = y === new Date().getFullYear() ? Math.max(1, (Math.min(now, end) - start) / (7 * 86400000)) : 52;
    const avgPerWeek = ws.length / weeksElapsed;

    // Récords personales conquistados durante el año
    const ascAll = data.workouts.slice().sort((a, b) => a.startedAt - b.startedAt);
    const prEvents = [];
    ascAll.forEach((w, i) => {
      if (w.startedAt < start || w.startedAt >= end) return;
      computePRsForWorkout(w, ascAll.slice(0, i)).forEach(p => prEvents.push({ exerciseId: p.exerciseId, type: p.type, value: p.value, ts: w.startedAt }));
    });
    const prCount = prEvents.length;
    const seenEx = {};
    const topPRs = [];
    prEvents.filter(p => p.type !== 'volume').sort((a, b) => b.ts - a.ts).forEach(p => {
      if (seenEx[p.exerciseId] || topPRs.length >= 4) return;
      seenEx[p.exerciseId] = true;
      topPRs.push({ exercise: getExercise(p.exerciseId).name, label: yearPRLabel(p.type), value: yearPRValue(p) });
    });

    // Peso corporal dentro del año (registros en kg)
    const bw = data.bodyweight.filter(b => b.date >= y + '-01-01' && b.date <= y + '-12-31' && Number(b.weight) > 0).sort((a, b) => a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
    let bwChange = null, bwKg = 0;
    if (bw.length) bwKg = Number(bw[bw.length - 1].weight) || 0;
    if (bw.length >= 2) {
      const from = Number(bw[0].weight), to = Number(bw[bw.length - 1].weight);
      bwChange = { from: from, to: to, diff: to - from };
    }

    return Object.assign(out, {
      empty: false, volumeKg: volumeKg, durationMs: durationMs, sets: sets, reps: reps,
      months: months, activeMonths: activeMonths, bestMonth: bestMonth, avgPerWeek: avgPerWeek,
      favDayIdx: favDayIdx, activeDays: activeDays, avgDur: avgDur,
      topExercises: topExercises, muscles: muscles, muscleTotal: muscleTotal,
      heaviest: heaviest, best1rm: best1rm, bestWorkout: bestWorkout, longest: longest,
      prCount: prCount, topPRs: topPRs, bwChange: bwChange, bwKg: bwKg
    });
  }
  function yearPRLabel(type) {
    return type === 'weight' ? 'Peso máximo' : type === 'e1rm' ? '1RM estimado' : type === 'volume' ? 'Mejor volumen de sesión' : 'Más repeticiones';
  }
  function yearPRValue(p) {
    if (p.type === 'volume') return fmtVolume(p.value, true, 0);
    if (p.type === 'reps') return fmtInt(p.value) + ' reps';
    return fmtWeight(p.value, true, 1);
  }
  function yearReviewShareText(rv) {
    const lines = ['Mi ' + rv.year + ' en Forge', ''];
    lines.push('· ' + fmtInt(rv.workouts.length) + (rv.workouts.length === 1 ? ' entrenamiento' : ' entrenamientos') + ' en ' + rv.activeDays + (rv.activeDays === 1 ? ' día' : ' días'));
    lines.push('· ' + fmtVolume(rv.volumeKg, true, 0) + ' de volumen');
    lines.push('· ' + fmtTotalHours(rv.durationMs) + ' entrenando');
    lines.push('· ' + fmtInt(rv.sets) + ' series y ' + fmtInt(rv.prCount) + (rv.prCount === 1 ? ' récord personal' : ' récords personales'));
    if (rv.topExercises.length) lines.push('· Ejercicio estrella: ' + rv.topExercises[0].name);
    if (rv.muscles.length) lines.push('· Músculo más trabajado: ' + rv.muscles[0].name);
    lines.push('', 'Hecho con Forge');
    return lines.join('\n');
  }
  function yrRow(label, main, value) {
    return '<div class="yr-row"><span class="yr-row-l">' + esc(label) + '</span><strong class="yr-row-m">' + esc(main) + '</strong><span class="yr-row-v">' + esc(value) + '</span></div>';
  }
  function yearReviewSlides(rv) {
    const slides = [];
    const st = (v, l) => '<div class="yr-stat"><strong>' + v + '</strong><span>' + esc(l) + '</span></div>';

    // 1. Portada
    slides.push('<div class="yr-inner yr-cover">' +
      '<span class="yr-kicker">' + icon('sparkles', 15) + ' Tu año en Forge</span>' +
      '<div class="yr-year-giant">' + rv.year + '</div>' +
      '<p class="yr-lead">Doce meses forjados serie a serie.</p>' +
      '<div class="yr-triple">' +
        st(fmtInt(rv.workouts.length), rv.workouts.length === 1 ? 'entrenamiento' : 'entrenamientos') +
        st(fmtVolume(rv.volumeKg, true, 0), 'de volumen') +
        st(esc(fmtTotalHours(rv.durationMs)), 'entrenando') +
      '</div>' +
      '<div class="yr-swipe">Desliza para ver tu historia ' + icon('right', 14) + '</div>' +
    '</div>');

    // 2. Constancia
    slides.push('<div class="yr-inner">' +
      '<span class="yr-kicker">' + icon('target', 15) + ' Constancia</span>' +
      '<h2 class="yr-h">' + fmtInt(rv.workouts.length) + (rv.workouts.length === 1 ? ' entrenamiento' : ' entrenamientos') + '</h2>' +
      '<p class="yr-lead">Entrenaste ' + rv.activeDays + (rv.activeDays === 1 ? ' día' : ' días') + ' en ' + rv.activeMonths + ' de 12 meses.</p>' +
      '<div class="yr-ring-row">' +
        '<div class="yr-ring-wrap chart-wrap"><canvas id="yr-ring"></canvas></div>' +
        '<div class="yr-ring-side">' +
          st(fmtInt(rv.bestMonth.count), 'en ' + rv.bestMonth.name + ', tu mejor mes') +
          st(fmtNum(rv.avgPerWeek, 1), 'entrenos por semana') +
          st(fmtInt(rv.activeDays), 'días activos') +
        '</div>' +
      '</div>' +
      '<div class="yr-chart-wrap chart-wrap"><canvas id="yr-months"></canvas></div>' +
      '<p class="yr-caption">Entrenamientos por mes</p>' +
    '</div>');

    // 3. Volumen
    let volRows = yrRow('Sesión más fuerte', rv.bestWorkout.name, fmtVolume(rv.bestWorkout.volumeKg, true, 0));
    if (rv.heaviest) volRows += yrRow('Serie más pesada', getExercise(rv.heaviest.exerciseId).name, fmtWeight(rv.heaviest.weight, true, 1) + ' × ' + rv.heaviest.reps);
    if (rv.best1rm) volRows += yrRow('Mejor 1RM estimado', getExercise(rv.best1rm.exerciseId).name, fmtWeight(rv.best1rm.value, true, 1));
    volRows += yrRow('Media por sesión', 'Volumen', fmtVolume(rv.volumeKg / rv.workouts.length, true, 0));
    slides.push('<div class="yr-inner">' +
      '<span class="yr-kicker">' + icon('zap', 15) + ' Fuerza acumulada</span>' +
      '<h2 class="yr-giant-num">' + fmtVolume(rv.volumeKg, false, 0) + ' <small>' + unit() + '</small></h2>' +
      '<p class="yr-lead">Volumen total levantado: peso × repeticiones de cada serie de trabajo.</p>' +
      '<div class="yr-list">' + volRows + '</div>' +
    '</div>');

    // 4. Tiempo
    slides.push('<div class="yr-inner">' +
      '<span class="yr-kicker">' + icon('clock', 15) + ' Tiempo bien invertido</span>' +
      '<h2 class="yr-giant-num">' + esc(fmtTotalHours(rv.durationMs)) + '</h2>' +
      '<p class="yr-lead">Entrenando durante ' + rv.year + '.</p>' +
      '<div class="yr-grid2">' +
        st(esc(fmtDurationLong(rv.longest.durationMs)), 'sesión más larga · ' + rv.longest.name) +
        st(esc(fmtDuration(rv.avgDur)), 'duración media') +
        st(esc(cap(YEAR_WEEKDAYS[rv.favDayIdx])), 'tu día favorito') +
        st(fmtInt(rv.sets), 'series completadas') +
      '</div>' +
    '</div>');

    // 5. Ejercicio estrella
    if (rv.topExercises.length) {
      const top = rv.topExercises[0];
      const podium = rv.topExercises.slice(0, 5).map((e, i) =>
        '<div class="yr-rank"><span class="yr-rank-n">' + (i + 1) + '</span><i class="muscle-dot sm" style="background:' + e.muscle.color + '"></i>' +
        '<span class="yr-rank-main"><strong>' + esc(e.name) + '</strong><small>' + esc(e.muscle.name) + ' · ' + e.sessions + (e.sessions === 1 ? ' sesión' : ' sesiones') + '</small></span>' +
        '<span class="yr-rank-val">' + e.sets + ' series</span></div>').join('');
      slides.push('<div class="yr-inner">' +
        '<span class="yr-kicker">' + icon('medal', 15) + ' Tu ejercicio estrella</span>' +
        '<h2 class="yr-h yr-ex-name">' + esc(top.name) + '</h2>' +
        '<span class="tag yr-muscle-tag" style="color:' + top.muscle.color + ';background:' + hexToRgba(top.muscle.color, 0.14) + '">' + esc(top.muscle.name) + '</span>' +
        '<p class="yr-lead">Lo trabajaste en ' + top.sessions + (top.sessions === 1 ? ' sesión' : ' sesiones') + ' con ' + top.sets + ' series y ' + fmtVolume(top.volumeKg, true, 0) + ' de volumen.</p>' +
        '<div class="yr-ranks">' + podium + '</div>' +
      '</div>');
    }

    // 6. Músculos
    const mTotal = rv.muscleTotal || 1;
    const legend = rv.muscles.slice(0, 5).map(m =>
      '<div class="yr-legend-row"><i class="muscle-dot sm" style="background:' + m.color + '"></i><span class="yr-legend-name">' + esc(m.name) + '</span>' +
      '<span class="yr-legend-pct">' + Math.round((m.count / mTotal) * 100) + '%</span><span class="yr-legend-count">' + m.count + ' series</span></div>').join('');
    slides.push('<div class="yr-inner">' +
      '<span class="yr-kicker">' + icon('chart', 15) + ' Reparto muscular</span>' +
      '<h2 class="yr-h">Dónde pusiste el foco</h2>' +
      '<div class="yr-donut-wrap chart-wrap"><canvas id="yr-donut"></canvas></div>' +
      '<div class="yr-legend">' + legend + '</div>' +
      '<p class="yr-caption">' + fmtInt(rv.sets) + ' series de trabajo en total</p>' +
    '</div>');

    // 7. Récords
    const prRows = rv.topPRs.length
      ? '<div class="yr-ranks">' + rv.topPRs.map((p, i) =>
          '<div class="yr-rank"><span class="yr-rank-n">' + (i + 1) + '</span><span class="yr-rank-main"><strong>' + esc(p.exercise) + '</strong><small>' + esc(p.label) + '</small></span><span class="yr-rank-val">' + esc(p.value) + '</span></div>').join('') + '</div>'
      : '<p class="yr-lead">Cada serie de ' + rv.year + ' pone la base para tus próximos récords.</p>';
    const bwRow = rv.bwChange
      ? '<div class="yr-list yr-bw-row">' + yrRow('Peso corporal', fmtWeight(rv.bwChange.from, true, 1) + ' → ' + fmtWeight(rv.bwChange.to, true, 1), (rv.bwChange.diff > 0 ? '+' : '') + fmtWeight(rv.bwChange.diff, true, 1)) + '</div>'
      : '';
    slides.push('<div class="yr-inner">' +
      '<span class="yr-kicker">' + icon('trophy', 15) + ' Récords personales</span>' +
      '<h2 class="yr-giant-num">' + fmtInt(rv.prCount) + ' <small>' + (rv.prCount === 1 ? 'récord' : 'récords') + '</small></h2>' +
      '<p class="yr-lead">Marcas personales superadas durante ' + rv.year + '.</p>' +
      prRows + bwRow +
    '</div>');

    // 8. Cierre
    slides.push('<div class="yr-inner">' +
      '<span class="yr-kicker">' + icon('sparkles', 15) + ' Cierre</span>' +
      '<h2 class="yr-h">Un ' + rv.year + ' más fuerte</h2>' +
      '<p class="yr-lead">Tu año en cifras, de un vistazo.</p>' +
      '<div class="yr-grid2">' +
        st(fmtInt(rv.workouts.length), 'entrenamientos') +
        st(fmtVolume(rv.volumeKg, true, 0), 'de volumen') +
        st(esc(fmtTotalHours(rv.durationMs)), 'entrenando') +
        st(fmtInt(rv.sets), 'series de trabajo') +
        st(fmtInt(rv.reps), 'repeticiones') +
        st(fmtInt(rv.activeDays), 'días activos') +
        st(esc(rv.topExercises.length ? rv.topExercises[0].name : '—'), 'ejercicio estrella') +
        st(esc(cap(YEAR_WEEKDAYS[rv.favDayIdx] || '—')), 'día favorito') +
      '</div>' +
      '<div class="yr-actions">' +
        '<button class="btn btn-primary btn-block" type="button" data-action="share-year-review">' + icon('share', 17) + ' Compartir resumen</button>' +
        '<button class="btn btn-outline btn-block mt-8" type="button" data-action="close-modal">Volver a mis entrenos</button>' +
      '</div>' +
    '</div>');

    return slides;
  }
  function yearReviewModalHtml(m) {
    const years = yearReviewYears();
    let year = Number(m.year) || yearReviewDefaultYear();
    if (years.indexOf(year) === -1) year = years[0];
    const idx = years.indexOf(year);
    const older = idx < years.length - 1 ? years[idx + 1] : null;
    const newer = idx > 0 ? years[idx - 1] : null;
    const rv = computeYearReview(year);
    const top = '<div class="yr-top">' +
      '<button class="icon-btn subtle" type="button" data-action="close-modal" aria-label="Cerrar">' + icon('x', 22) + '</button>' +
      '<div class="yr-years">' +
        '<button class="yr-nav" type="button" data-action="yr-year" data-year="' + (older || '') + '"' + (older ? '' : ' disabled') + ' aria-label="Año anterior">' + icon('back', 18) + '</button>' +
        '<span class="yr-resumen">Resumen <strong>' + year + '</strong></span>' +
        '<button class="yr-nav" type="button" data-action="yr-year" data-year="' + (newer || '') + '"' + (newer ? '' : ' disabled') + ' aria-label="Año siguiente">' + icon('right', 18) + '</button>' +
      '</div>' +
      (rv.empty ? '<span class="yr-top-sp"></span>' : '<button class="icon-btn subtle" type="button" data-action="share-year-review" aria-label="Compartir resumen">' + icon('share', 20) + '</button>') +
    '</div>';
    if (rv.empty) {
      return top + '<div class="yr-empty">' +
        '<div class="yr-empty-ic">' + icon('sparkles', 30) + '</div>' +
        '<h2>Sin entrenamientos en ' + year + '</h2>' +
        '<p class="muted small-text">Cuando termines tu primer entreno de ' + year + ', aquí tendrás tu resumen anual con volumen, récords y tu ejercicio estrella.</p>' +
        '<button class="btn btn-primary btn-sm" type="button" data-action="close-modal">Volver</button>' +
        (years.length > 1 ? '<p class="muted tiny">Usa las flechas de arriba para ver otro año.</p>' : '') +
      '</div>';
    }
    const slides = yearReviewSlides(rv);
    const dots = slides.map((_, i) => '<button class="yr-dot' + (i === 0 ? ' active' : '') + '" type="button" data-action="yr-goto" data-idx="' + i + '" aria-label="Diapositiva ' + (i + 1) + ' de ' + slides.length + '"></button>').join('');
    return top + '<div class="yr-progress">' + dots + '</div>' +
      '<div class="yr-deck" id="yr-deck">' + slides.map((s, i) => '<section class="yr-slide yr-s' + (i + 1) + '" data-yr-slide="' + i + '">' + s + '</section>').join('') + '</div>';
  }
  function attachYearScroll() {
    const deck = document.getElementById('yr-deck');
    if (!deck || deck.dataset.bound) return;
    deck.dataset.bound = '1';
    let raf = null;
    const updateDots = () => {
      const w = deck.clientWidth || 1;
      const cur = Math.max(0, Math.min(deck.children.length - 1, Math.round(deck.scrollLeft / w)));
      $$('.yr-dot').forEach((d, i) => { d.classList.toggle('active', i === cur); d.classList.toggle('done', i < cur); });
    };
    deck.addEventListener('scroll', () => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = null; updateDots(); });
    }, { passive: true });
  }

  // ---------- Estadísticas: rangos, constancia y acciones ----------
  function statsFrameTotals(frame) {
    let since = 0;
    if (frame === '12w') since = startOfWeek(new Date()).getTime() - 11 * 7 * 86400000;
    else if (frame === 'year') since = new Date(new Date().getFullYear(), 0, 1).getTime();
    let count = 0, volumeKg = 0, durationMs = 0, reps = 0, sets = 0;
    data.workouts.forEach(w => {
      if (w.startedAt < since) return;
      count++; volumeKg += workoutVolumeKg(w); durationMs += workoutDuration(w); reps += workoutReps(w); sets += workoutSetsCount(w);
    });
    return { count: count, volumeKg: volumeKg, durationMs: durationMs, reps: reps, sets: sets };
  }
  function activityHeatmapHtml() {
    const weeks = 16;
    const today = new Date(); today.setHours(23, 59, 59, 999);
    const todayEnd = today.getTime();
    const wkStart = startOfWeek(new Date());
    const oldest = new Date(wkStart); oldest.setDate(wkStart.getDate() - (weeks - 1) * 7);
    const map = {};
    let maxVol = 0;
    data.workouts.forEach(w => {
      const k = dayKey(w.startedAt); const e = map[k] || (map[k] = { n: 0, vol: 0 });
      e.n++; e.vol += workoutVolumeKg(w);
      if (e.vol > maxVol) maxVol = e.vol;
    });
    let cells = '', active = 0;
    for (let wk = 0; wk < weeks; wk++) {
      for (let d = 0; d < 7; d++) {
        const day = new Date(oldest); day.setDate(oldest.getDate() + wk * 7 + d);
        const ts = day.getTime();
        if (ts > todayEnd) { cells += '<span class="hm-cell future"></span>'; continue; }
        const k = dayKey(ts); const hit = map[k];
        if (!hit) { cells += '<span class="hm-cell l0" title="' + esc(fmtDayShort(ts)) + ' · sin entrenos"></span>'; continue; }
        active++;
        const lvl = Math.max(1, Math.min(4, Math.ceil((hit.vol / Math.max(1, maxVol)) * 4)));
        cells += '<span class="hm-cell l' + lvl + '" title="' + esc(fmtDayShort(ts) + ' · ' + hit.n + (hit.n === 1 ? ' entreno' : ' entrenos') + ' · ' + fmtVolume(hit.vol, true, 0)) + '"></span>';
      }
    }
    return {
      active: active,
      html: '<div class="heatmap">' + cells + '</div>' +
        '<div class="heatmap-foot"><span>' + active + (active === 1 ? ' día activo' : ' días activos') + ' en las últimas ' + weeks + ' semanas</span>' +
        '<span class="heatmap-legend">Menos <i class="l0"></i><i class="l1"></i><i class="l2"></i><i class="l3"></i><i class="l4"></i> Más</span></div>'
    };
  }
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
  function toLocalDatetimeValue(ts) {
    const d = new Date(ts || Date.now());
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + 'T' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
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
    if (m.type === 'copytext') {
      return {
        cls: 'sheet-small',
        html: sheetHeader(m.title || 'Copiar', 'Selecciona todo y copia', 'close-modal') +
          '<div class="pad-x"><p class="muted tiny">Mantén pulsado el texto, elige «Seleccionar todo» y luego «Copiar». Después pégalo como URL del marcador en Safari.</p>' +
          '<textarea class="text-input textarea-input mt-8" id="copytext-area" rows="6" readonly>' + esc(m.text || '') + '</textarea></div>' +
          '<div class="btn-row pad-x mt-16"><button class="btn btn-outline" type="button" data-action="close-modal">Cerrar</button><button class="btn btn-primary" type="button" data-action="copytext-copy">Copiar</button></div>'
      };
    }
    if (m.type === 'pastehevy') {
      return {
        cls: 'sheet-small',
        html: sheetHeader('Pegar de Hevy', 'Reemplaza los datos que vinieron de Hevy', 'close-modal') +
          '<div class="pad-x"><p class="muted tiny">En Safari abre hevy.com con tu sesión, toca el marcador de Forge, pulsa «Copiar todo» y pega aquí el texto.</p>' +
          '<textarea class="text-input textarea-input mt-8" id="pastehevy-area" rows="7" placeholder="Pega aquí lo copiado desde Hevy" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea></div>' +
          '<div class="btn-row pad-x mt-16"><button class="btn btn-outline" type="button" data-action="close-modal">Cancelar</button><button class="btn btn-primary" type="button" data-action="hevy-paste-import">Importar y reemplazar</button></div>'
      };
    }
    if (m.type === 'summary') {
      const w = data.workouts.find(x => x.id === m.workoutId);
      if (!w) return null;
      const prs = m.prs || [];
      const sumMuscles = workoutMuscles(w).slice(0, 5);
      return {
        cls: 'sheet-scroll',
        html: '<div class="summary-hero"><div class="summary-check">' + icon('check', 30) + '</div><h2>¡Entrenamiento completado!</h2>' +
          '<p>' + esc(w.name) + ' · ' + esc(fmtDateMed(w.startedAt)) + ', ' + fmtTime(w.startedAt) + '</p></div>' +
          '<div class="summary-stats four"><div><small>Duración</small><strong>' + esc(fmtDurationLong(workoutDuration(w))) + '</strong></div>' +
          '<div><small>Volumen</small><strong>' + fmtVolume(workoutVolumeKg(w), true, 0) + '</strong></div>' +
          '<div><small>Series</small><strong>' + workoutSetsCount(w) + '</strong></div>' +
          '<div><small>Reps</small><strong>' + fmtInt(workoutReps(w)) + '</strong></div></div>' +
          (sumMuscles.length ? '<div class="summary-muscles">' + sumMuscles.map(x => '<span class="tag" style="color:' + x.color + ';background:' + hexToRgba(x.color, 0.13) + '">' + esc(x.name) + ' · ' + x.count + '</span>').join('') + '</div>' : '') +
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
            menuRow('workout-desc', 'note', w.description ? 'Editar descripción' : 'Añadir descripción', 'Notas generales de la sesión') +
            menuRow('discard-workout', 'trash', 'Descartar entrenamiento', 'Se pierde todo lo registrado', true) +
          '</div>'
      };
    }
    if (m.type === 'exercise-menu') {
      const w = data.activeWorkout;
      const ex = w && w.exercises.find(e => e.eid === m.eid);
      if (!ex) return null;
      const name = getExercise(ex.exerciseId).name;
      const pinned = data.settings.exerciseNotes && data.settings.exerciseNotes[ex.exerciseId];
      const inSuper = supersetKey(ex) != null;
      return {
        cls: 'sheet-small',
        html: sheetHeader(name, 'Opciones del ejercicio') +
          '<div class="menu-card">' +
            menuRow('ex-note', 'note', ex.notes ? 'Editar nota' : 'Añadir nota', 'Indicaciones para esta sesión') +
            menuRow('ex-pin', 'pin', pinned ? 'Editar nota fijada' : 'Fijar nota del ejercicio', pinned ? '«' + pinned.slice(0, 46) + (pinned.length > 46 ? '…' : '') + '»' : 'Se muestra siempre en este ejercicio') +
            menuRow('ex-superset', 'repeat', inSuper ? 'Salir de la superserie' : 'Formar superserie', 'Agrupa con el siguiente ejercicio') +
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
      const folder = r.folderId ? folderById(r.folderId) : null;
      const sub = (folder ? folder.title + ' · ' : '') + r.exercises.length + ' ejercicios · ' + meta.totalSets + ' series' + (r.hevyId ? ' · Hevy' : '');
      const estMin = Math.max(5, Math.round((meta.totalSets * ((Number(data.settings.restSeconds) || 90) + 45)) / 60));
      let lastSs = null;
      const exRows = r.exercises.map((re, i) => {
        const ex = getExercise(re.exerciseId); const mu = getMuscle(ex.muscle);
        let target = re.sets + ' × ' + re.reps;
        if (Array.isArray(re.hevySets) && re.hevySets.length) {
          const first = re.hevySets[0];
          if (first.minReps != null && first.maxReps != null && first.minReps !== first.maxReps) target = re.sets + ' × ' + first.minReps + '-' + first.maxReps;
          else if (first.reps) target = re.sets + ' × ' + first.reps;
        }
        const ss = re.supersetId != null && re.supersetId !== '' && String(re.supersetId) !== String(lastSs);
        lastSs = re.supersetId != null && re.supersetId !== '' ? re.supersetId : null;
        return (ss ? '<div class="ss-divider">' + icon('repeat', 12) + ' Superserie</div>' : '') +
          '<div class="detail-row"><span class="detail-num">' + (i + 1) + '</span><span class="dr-main"><strong>' + esc(ex.name) + '</strong><small><i class="muscle-dot sm" style="background:' + mu.color + '"></i>' + esc(mu.name) + ' · ' + esc(ex.equipment) + '</small>' +
          (re.notes ? '<small class="dr-note">' + icon('note', 11) + ' ' + esc(re.notes) + '</small>' : '') + '</span><span class="detail-target">' + esc(target) + '</span></div>';
      }).join('');
      return {
        cls: '',
        html: sheetHeader(r.name, sub) +
          '<div class="sheet-body">' +
            (tags ? '<div class="chips mb-12">' + tags + '</div>' : '') +
            '<div class="routine-meta">' +
              '<div><small>Ejercicios</small><strong>' + r.exercises.length + '</strong></div>' +
              '<div><small>Series totales</small><strong>' + meta.totalSets + '</strong></div>' +
              '<div><small>Duración est.</small><strong>~' + estMin + ' min</strong></div>' +
            '</div>' +
            (r.notes ? '<div class="ex-note routine-note mb-12">' + icon('note', 13) + '<span>' + esc(r.notes) + '</span></div>' : '') +
            '<div class="detail-list">' + exRows + '</div>' +
          '</div>' +
          '<div class="sheet-footer"><button class="btn btn-primary btn-block btn-lg" type="button" data-action="start-routine-modal" data-id="' + esc(r.id) + '">' + icon('play', 18) + ' Empezar rutina</button>' +
            '<div class="btn-row mt-8"><button class="btn btn-outline" type="button" data-action="edit-routine" data-id="' + esc(r.id) + '">' + icon('edit', 16) + ' Editar</button>' +
            '<button class="btn btn-outline" type="button" data-action="share-routine" data-id="' + esc(r.id) + '">' + icon('share', 16) + ' Compartir</button></div>' +
            '<button class="btn btn-ghost danger btn-block mt-6" type="button" data-action="delete-routine" data-id="' + esc(r.id) + '">' + icon('trash', 16) + ' Eliminar</button></div>'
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
          let line = (showKg ? 'Peso corporal' : fmtWeight(s.weight, true, 1)) + ' × ' + s.reps;
          if (s.rpe) line += ' · RPE ' + s.rpe;
          if (s.duration) line += ' · ' + fmtSetDuration(s.duration);
          if (s.distance) line += ' · ' + fmtDistance(s.distance);
          if (s.type && s.type !== 'normal') line += ' · ' + setTypeLabel(s.type);
          return '<div class="hist-set ' + (s.type && s.type !== 'normal' ? 't-' + s.type : '') + '"><span class="hs-num">' + (mark ? '<i>' + mark + '</i>' : '') + (i + 1) + '</span><span class="hs-main">' + esc(line) + '</span></div>';
        }).join('');
        return '<div class="hist-ex"><div class="hist-ex-head"><span class="muscle-dot" style="background:' + mu.color + '"></span><div><strong>' + esc(ex.name) + '</strong><small>' + esc(mu.name) + ' · ' + esc(ex.equipment) + '</small></div></div>' +
          (ex0.notes ? '<div class="ex-note">' + icon('note', 13) + '<span>' + esc(ex0.notes) + '</span></div>' : '') +
          '<div class="hist-sets">' + setsHtml + '</div></div>';
      }).join('');
      return {
        cls: '',
        html: sheetHeader(w.name, fmtDateLong(w.startedAt) + ' · ' + fmtTime(w.startedAt) + (w.source === 'hevy' ? ' · Hevy' : w.source === 'csv' ? ' · CSV' : '')) +
          '<div class="sheet-body">' +
            (w.description ? '<div class="desc-box mb-12">' + esc(w.description) + '</div>' : '') +
            '<div class="summary-stats compact"><div><small>Duración</small><strong>' + esc(fmtDurationLong(workoutDuration(w))) + '</strong></div>' +
            '<div><small>Volumen</small><strong>' + fmtVolume(workoutVolumeKg(w), true, 0) + '</strong></div>' +
            '<div><small>Series</small><strong>' + workoutSetsCount(w) + '</strong></div></div>' + exHtml +
          '</div>' +
          '<div class="sheet-footer"><button class="btn btn-primary btn-block" type="button" data-action="repeat-workout" data-id="' + esc(w.id) + '">' + icon('repeat', 18) + ' Repetir entrenamiento</button>' +
          '<div class="btn-row mt-8"><button class="btn btn-outline" type="button" data-action="edit-workout" data-id="' + esc(w.id) + '">' + icon('edit', 16) + ' Editar</button>' +
          '<button class="btn btn-outline" type="button" data-action="share-workout" data-id="' + esc(w.id) + '">' + icon('share', 16) + ' Compartir</button></div>' +
          '<button class="btn btn-ghost danger btn-block mt-6" type="button" data-action="delete-workout" data-id="' + esc(w.id) + '">' + icon('trash', 16) + ' Eliminar del historial</button></div>'
      };
    }
    if (m.type === 'workout-edit') {
      const we = state.weDraft;
      if (!we) return null;
      const d = we.draft;
      const w0 = data.workouts.find(x => x.id === we.workoutId);
      const exHtml = d.exercises.map((ex, i) => {
        const exDef = getExercise(ex.exerciseId); const mu = getMuscle(exDef.muscle);
        const rows = ex.sets.map((s, j) =>
          '<div class="we-set"><span class="we-num">' + (j + 1) + '</span>' +
          '<input class="text-input we-in" type="text" inputmode="decimal" autocomplete="off" data-we-set="weight" data-ex-idx="' + i + '" data-set-idx="' + j + '" value="' + (s.weight ? esc(String(round(toDisp(s.weight), 2))) : '') + '" placeholder="' + unit() + '" aria-label="Peso serie ' + (j + 1) + '">' +
          '<input class="text-input we-in" type="text" inputmode="numeric" autocomplete="off" data-we-set="reps" data-ex-idx="' + i + '" data-set-idx="' + j + '" value="' + (s.reps ? esc(String(s.reps)) : '') + '" placeholder="reps" aria-label="Reps serie ' + (j + 1) + '">' +
          '<input class="text-input we-in" type="text" inputmode="decimal" autocomplete="off" data-we-set="rpe" data-ex-idx="' + i + '" data-set-idx="' + j + '" value="' + (s.rpe != null ? esc(String(s.rpe)) : '') + '" placeholder="RPE" aria-label="RPE serie ' + (j + 1) + '">' +
          '<button class="icon-btn subtle danger" type="button" data-action="we-remove-set" data-idx="' + i + '" data-sidx="' + j + '" aria-label="Quitar serie">' + icon('x', 16) + '</button></div>').join('');
        return '<div class="we-ex card"><div class="we-ex-head"><span class="muscle-dot" style="background:' + mu.color + '"></span><strong>' + esc(exDef.name) + '</strong>' +
          '<button class="icon-btn subtle danger" type="button" data-action="we-remove-ex" data-idx="' + i + '" aria-label="Quitar ejercicio">' + icon('trash', 16) + '</button></div>' +
          '<div class="we-sets">' + rows + '</div>' +
          '<button class="add-set-btn" type="button" data-action="we-add-set" data-idx="' + i + '">' + icon('plus', 15) + ' Añadir serie</button>' +
          '<input class="text-input we-note" type="text" data-we-ex="notes" data-idx="' + i + '" maxlength="240" placeholder="Nota del ejercicio (opcional)" value="' + esc(ex.notes || '') + '" autocomplete="off"></div>';
      }).join('');
      return {
        cls: '',
        html: sheetHeader('Editar entrenamiento', w0 ? fmtDateLong(w0.startedAt) : '', 'we-cancel') +
          '<div class="sheet-body">' +
            (w0 && w0.hevyId ? '<div class="note-box warn mb-12"><strong>Viene de Hevy</strong>Si lo editas aquí, la próxima sincronización restaurará la versión de Hevy.</div>' : '') +
            '<label class="field-label" for="we-name">Nombre</label>' +
            '<input class="text-input" id="we-name" type="text" data-we="name" maxlength="80" value="' + esc(d.name || '') + '" autocomplete="off">' +
            '<label class="field-label mt-10" for="we-started">Inicio</label>' +
            '<input class="text-input" id="we-started" type="datetime-local" data-we="started" value="' + esc(toLocalDatetimeValue(d.startedAt)) + '">' +
            '<label class="field-label mt-10" for="we-desc">Descripción</label>' +
            '<textarea class="text-input textarea-input" id="we-desc" data-we="description" rows="2" maxlength="600" placeholder="Sensaciones, notas de la sesión…">' + esc(d.description || '') + '</textarea>' +
            '<div class="section-head mt-16"><h2>Ejercicios</h2><span class="muted tiny">' + d.exercises.length + '</span></div>' +
            (exHtml || '<div class="card pad muted small-text mb-10">Añade un ejercicio.</div>') +
            '<button class="btn btn-outline btn-block" type="button" data-action="we-add-ex">' + icon('plus', 17) + ' Añadir ejercicio</button>' +
          '</div>' +
          '<div class="sheet-footer"><div class="btn-row"><button class="btn btn-outline" type="button" data-action="we-cancel">Cancelar</button>' +
          '<button class="btn btn-primary" type="button" data-action="we-save">' + icon('check', 17) + ' Guardar</button></div></div>'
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
      const editing = m.editId ? data.bodyweight.find(b => b.id === m.editId) : null;
      const entries = data.bodyweight.slice().sort((a, b) => a.date < b.date ? 1 : a.date > b.date ? -1 : 0);
      const rows = entries.length ? '<div class="list mt-12">' + entries.map(b => {
        const sum = bmSummaryText(b);
        return '<div class="list-row static bm-row"><span class="lr-main"><strong>' + esc(cap(fmtDateMed(isoToTs(b.date)))) + (b.hevy ? ' <em class="src-tag">Hevy</em>' : '') + '</strong><small>' + esc(sum || 'Sin medidas') + '</small></span>' +
          '<button class="icon-btn subtle" type="button" data-action="edit-bodyweight" data-id="' + esc(b.id) + '" aria-label="Editar registro">' + icon('edit', 16) + '</button>' +
          '<button class="icon-btn subtle danger" type="button" data-action="delete-bodyweight" data-id="' + esc(b.id) + '" aria-label="Eliminar registro">' + icon('trash', 17) + '</button></div>';
      }).join('') + '</div>'
        : '<p class="muted small-text mt-12">Aún no tienes registros. Añade el primero arriba.</p>';
      const fieldHtml = BODY_FIELDS.map(f => {
        const val = editing && editing[f.key] != null ? bmDisp(f.key, editing[f.key]) : null;
        const suffix = f.kind === 'pct' ? ' (%)' : ' (' + bmUnitLabel(f.kind) + ')';
        const ph = f.key === 'weight' ? (unit() === 'kg' ? '80' : '176') : '—';
        return '<label class="mini-field"><span>' + esc(f.label) + suffix + '</span><input class="text-input" id="bm-' + f.key + '" type="text" inputmode="decimal" autocomplete="off" placeholder="' + ph + '" value="' + (val == null ? '' : esc(String(round(val, 2)))) + '"></label>';
      }).join('');
      return {
        cls: '',
        html: '<form id="modal-form" data-form="bodyweight" novalidate>' + sheetHeader(editing ? 'Editar medidas' : 'Medidas corporales', 'Peso, grasa, masa magra y perímetros') +
          '<div class="sheet-body">' +
          '<label class="field-label" for="bw-date">Fecha</label>' +
          '<input class="text-input" id="bw-date" type="date" value="' + esc(editing ? editing.date : todayIso()) + '" max="' + todayIso() + '">' +
          '<div class="bm-grid mt-12">' + fieldHtml + '</div>' +
          (editing && editing.hevy ? '<div class="note-box mt-10"><strong>Medida de Hevy</strong>Al guardar cambios aquí se mantienen en Forge; si Hevy envía una actualización de ese día, se combinarán.</div>' : '') +
          '<div class="section-mini mt-16 mb-4">Historial</div>' + rows +
          '</div><div class="sheet-footer"><button class="btn btn-primary btn-block" type="submit">' + icon('check', 18) + (editing ? ' Guardar cambios' : ' Guardar medidas') + '</button></div></form>'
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
    if (m.type === 'year-review') {
      return { cls: 'sheet-full yr-sheet', html: yearReviewModalHtml(m) };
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

  // Vuelca al borrador lo que el usuario haya escrito en el modal de editar entrenamiento.
  function syncWeDraftFromDom() {
    const we = state.weDraft;
    if (!we) return;
    const d = we.draft;
    const nameEl = document.getElementById('we-name');
    if (nameEl) d.name = nameEl.value;
    const descEl = document.getElementById('we-desc');
    if (descEl) d.description = descEl.value;
    const stEl = document.getElementById('we-started');
    if (stEl && stEl.value) {
      const ts = new Date(stEl.value).getTime();
      if (isFinite(ts) && ts > 0) d.startedAt = ts;
    }
    $$('[data-we-set]').forEach(inp => {
      const ex = d.exercises[Number(inp.dataset.exIdx)];
      const s = ex && ex.sets[Number(inp.dataset.setIdx)];
      if (!s) return;
      const raw = inp.value.trim().replace(',', '.');
      const field = inp.dataset.weSet;
      if (raw === '') { s[field] = null; return; }
      const v = parseNum(raw);
      if (v == null) return;
      if (field === 'weight') s.weight = Math.max(0, fromDisp(v));
      else if (field === 'reps') s.reps = Math.max(0, Math.round(v));
      else if (field === 'rpe') s.rpe = normRpe(v) || null;
    });
    $$('[data-we-ex]').forEach(inp => {
      const ex = d.exercises[Number(inp.dataset.idx)];
      if (ex && inp.dataset.weEx === 'notes') ex.notes = inp.value.slice(0, 240);
    });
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
    'routine-folder': el => { state.routineFolder = el.dataset.folder || 'all'; render(); },
    'routine-new-folder': () => openNewFolderModal(),
    'routine-toggle-ss': el => {
      const s = state.screen;
      if (!s || s.name !== 'routine-edit') return;
      const idx = s.draft.exercises.findIndex(x => x.id === el.dataset.reId);
      if (idx < 0) return;
      const re = s.draft.exercises[idx];
      if (re.supersetId != null && re.supersetId !== '') { re.supersetId = null; }
      else {
        const next = s.draft.exercises[idx + 1];
        if (!next) { toast('Añade otro ejercicio debajo para formar la superserie'); return; }
        const used = s.draft.exercises.map(x => Number(x.supersetId)).filter(n => isFinite(n));
        const sid = used.length ? Math.max.apply(null, used) + 1 : 0;
        re.supersetId = sid;
        if (next.supersetId == null || next.supersetId === '') next.supersetId = sid;
      }
      render();
    },
    'delete-folder': el => requestDeleteFolder(el.dataset.id),
    'hevy-save': () => hevySaveKey(),
    'hevy-test': () => hevyTestKey(),
    'hevy-sync': () => hevySyncNow(),
    'hevy-clear': () => hevyClearKey(),
    'toggle-hevy-auto': () => toggleHevyAuto(),
    'hevy-paste': () => hevyPasteFromClipboard(),
    'hevy-import-files': () => { const el = document.getElementById('hevy-files'); if (el) { el.value = ''; el.click(); } },
    'hevy-copy-bookmarklet': () => copyHevyBookmarklet(),
    'copytext-copy': () => {
      const ta = document.getElementById('copytext-area');
      if (!ta) return;
      let ok = false;
      try { ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length); ok = document.execCommand('copy'); } catch (e) { ok = false; }
      if (ok) { toast('Copiado'); return; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ta.value).then(() => toast('Copiado')).catch(() => toast('Mantén pulsado el texto para copiarlo'));
      } else toast('Mantén pulsado el texto para copiarlo');
    },
    'hevy-paste-import': () => {
      const ta = document.getElementById('pastehevy-area');
      const text = ta ? ta.value : '';
      if (!String(text).trim()) { toast('Pega primero lo copiado desde Hevy'); return; }
      try {
        const part = importHevyPayload(text);
        state.modal = null;
        finishHevyFreeImport([part], null);
      } catch (err) {
        toast((err && err.message) || 'No se pudo importar el texto');
      }
    },
    'hevy-import-workouts': () => { const el = document.getElementById('hevy-workouts-file'); if (el) { el.value = ''; el.click(); } },
    'hevy-import-measurements': () => { const el = document.getElementById('hevy-measurements-file'); if (el) { el.value = ''; el.click(); } },
    'open-tools': () => { state.screen = { name: 'tools' }; state.modal = null; render(); },
    'edit-workout': el => { const id = el.dataset.id; state.modal = null; openEditWorkout(id); },
    'share-workout': el => shareWorkout(el.dataset.id),
    'share-routine': el => shareRoutine(el.dataset.id),
    'we-cancel': () => { state.weDraft = null; state.modal = null; render(); },
    'we-save': () => saveWorkoutEdit(),
    'we-add-ex': () => { openPicker('edit-workout'); },
    'we-add-set': el => {
      const we = state.weDraft; if (!we) return;
      const ex = we.draft.exercises[Number(el.dataset.idx)]; if (!ex) return;
      syncWeDraftFromDom();
      const last = ex.sets[ex.sets.length - 1];
      ex.sets.push({ weight: last ? last.weight : null, reps: last ? last.reps : null, rpe: null, type: 'normal' });
      render();
    },
    'we-remove-set': el => {
      const we = state.weDraft; if (!we) return;
      const ex = we.draft.exercises[Number(el.dataset.idx)]; if (!ex) return;
      syncWeDraftFromDom();
      ex.sets.splice(Number(el.dataset.sidx), 1);
      render();
    },
    'we-remove-ex': el => {
      const we = state.weDraft; if (!we) return;
      syncWeDraftFromDom();
      we.draft.exercises.splice(Number(el.dataset.idx), 1);
      render();
    },
    'edit-bodyweight': el => {
      if (!data.bodyweight.some(b => b.id === el.dataset.id)) return;
      state.modal = { type: 'bodyweight', editId: el.dataset.id };
      render();
    },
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
    'ex-pin': () => {
      const m = state.modal; const w = data.activeWorkout;
      const ex = w && m && w.exercises.find(e => e.eid === m.eid);
      if (!ex) return;
      const cur = (data.settings.exerciseNotes && data.settings.exerciseNotes[ex.exerciseId]) || '';
      state.modal = {
        type: 'input', title: 'Nota fijada del ejercicio', subtitle: getExercise(ex.exerciseId).name,
        label: 'Se mostrará siempre en este ejercicio en cada entrenamiento', value: cur,
        placeholder: 'Ej. Codos a 45°, bajar hasta el pecho…', multiline: true, maxlength: 240, confirmLabel: 'Guardar nota fijada',
        onSubmit: val => {
          const txt = val.trim().replace(/\s+/g, ' ').slice(0, 240);
          if (!data.settings.exerciseNotes) data.settings.exerciseNotes = {};
          if (txt) data.settings.exerciseNotes[ex.exerciseId] = txt;
          else delete data.settings.exerciseNotes[ex.exerciseId];
          state.modal = null;
          saveData(true);
          render();
        }
      };
      render();
    },
    'ex-superset': () => { const m = state.modal; if (m && m.eid) toggleSuperset(m.eid); },
    'workout-desc': () => {
      const w = data.activeWorkout;
      if (!w) return;
      state.modal = {
        type: 'input', title: 'Descripción del entrenamiento', subtitle: w.name, label: 'Sensaciones, notas de la sesión…',
        value: w.description || '', placeholder: 'Ej. Buenas sensaciones, subir peso la próxima…', multiline: true, maxlength: 600, confirmLabel: 'Guardar descripción',
        onSubmit: val => {
          w.description = val.trim().slice(0, 600);
          state.modal = null;
          saveData(true);
          render();
        }
      };
      render();
    },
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
    'stats-frame': el => { const f = el.dataset.frame; state.statsFrame = f === '12w' || f === 'year' ? f : 'all'; render(); },
    'open-year-review': el => { state.modal = { type: 'year-review', year: Number(el.dataset.year) || yearReviewDefaultYear() }; render(); },
    'yr-year': el => {
      if (!el.dataset.year || !state.modal || state.modal.type !== 'year-review') return;
      state.modal = { type: 'year-review', year: Number(el.dataset.year) };
      render();
    },
    'yr-goto': el => {
      const deck = document.getElementById('yr-deck');
      if (!deck) return;
      const idx = Number(el.dataset.idx) || 0;
      if (deck.scrollTo) deck.scrollTo({ left: deck.clientWidth * idx, behavior: 'smooth' });
      else deck.scrollLeft = deck.clientWidth * idx;
    },
    'share-year-review': () => {
      if (!state.modal || state.modal.type !== 'year-review') return;
      const rv = computeYearReview(Number(state.modal.year) || new Date().getFullYear());
      if (rv.empty) return;
      shareText('Resumen ' + rv.year + ' en Forge', yearReviewShareText(rv));
    },
    'dash-measures': () => {
      if (state.tab !== 'stats') { state.tab = 'stats'; render(); }
      const el = document.getElementById('sec-measures');
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    'dash-stats': () => {
      if (state.tab !== 'stats') { state.tab = 'stats'; render(); }
      const el = document.getElementById('sec-stats');
      if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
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
      } else if (t.dataset.setField === 'rpe') {
        s.rpe = raw === '' ? null : normRpe(parseNum(raw));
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
    if (t.matches('[data-calc]')) { updateCalcs(); return; }
    if (t.matches('[data-we-set]')) {
      const we = state.weDraft; if (!we) return;
      const ex = we.draft.exercises[Number(t.dataset.exIdx)];
      const s = ex && ex.sets[Number(t.dataset.setIdx)];
      if (!s) return;
      const raw = t.value.trim().replace(',', '.');
      const field = t.dataset.weSet;
      if (raw === '') { s[field] = null; return; }
      const v = parseNum(raw);
      if (v == null) return;
      if (field === 'weight') s.weight = Math.max(0, fromDisp(v));
      else if (field === 'reps') s.reps = Math.max(0, Math.round(v));
      else if (field === 'rpe') s.rpe = normRpe(v);
      return;
    }
    if (t.matches('[data-we-ex]')) {
      const we = state.weDraft; if (!we) return;
      const ex = we.draft.exercises[Number(t.dataset.idx)];
      if (ex && t.dataset.weEx === 'notes') ex.notes = t.value.slice(0, 240);
      return;
    }
    if (t.matches('[data-we]')) {
      const we = state.weDraft; if (!we) return;
      if (t.dataset.we === 'name') we.draft.name = t.value;
      else if (t.dataset.we === 'description') we.draft.description = t.value;
      else if (t.dataset.we === 'started' && t.value) {
        const ts = new Date(t.value).getTime();
        if (isFinite(ts) && ts > 0) we.draft.startedAt = ts;
      }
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
      if (t.dataset.reField === 'notes') { re.notes = t.value.slice(0, 240); return; }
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
    if (t.id === 'stats-bm-select') {
      state.statsBmMetric = t.value;
      render();
      return;
    }
    if (t.id === 'hevy-files') {
      const files = t.files ? Array.prototype.slice.call(t.files) : [];
      t.value = '';
      if (files.length) handleHevyFiles(files);
      return;
    }
    if (t.id === 'hevy-workouts-file' || t.id === 'hevy-measurements-file') {
      const file = t.files && t.files[0];
      t.value = '';
      if (file) handleHevyCsvFile(t.id === 'hevy-measurements-file' ? 'measurements' : 'workouts', file);
      return;
    }
    if (t.matches('[data-we-set]')) {
      const we = state.weDraft;
      if (!we) return;
      const ex = we.draft.exercises[Number(t.dataset.exIdx)];
      const s = ex && ex.sets[Number(t.dataset.setIdx)];
      if (!s) return;
      const raw = t.value.trim().replace(',', '.');
      const field = t.dataset.weSet;
      if (raw === '') { s[field] = null; return; }
      const v = parseNum(raw);
      if (v == null) return;
      if (field === 'weight') s.weight = Math.max(0, fromDisp(v));
      else if (field === 'reps') s.reps = Math.max(0, Math.round(v));
      else if (field === 'rpe') s.rpe = normRpe(v);
      return;
    }
    if (t.matches('[data-re-field="notes"]')) {
      const s = state.screen;
      if (!s || s.name !== 'routine-edit') return;
      const card = t.closest('.re-card'); if (!card) return;
      const re = s.draft.exercises.find(x => x.id === card.dataset.reId); if (!re) return;
      re.notes = t.value.slice(0, 240);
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

    // Al volver del segundo plano o recuperar red, sincroniza con Hevy al instante.
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && window.ForgeHevy) window.ForgeHevy.kick();
    });
    window.addEventListener('online', () => { if (window.ForgeHevy) window.ForgeHevy.kick(); });
    window.addEventListener('pageshow', () => { if (window.ForgeHevy) window.ForgeHevy.kick(); });

    render();
    setInterval(tick, 250);
    tick();

    // Sincronización en vivo con Hevy (solo con clave guardada y sincronización activada)
    if (window.ForgeHevy) {
      window.ForgeHevy.startLive();
      setTimeout(() => { window.ForgeHevy.kick(); }, 900);
    }

    // Actualización automática: compara version.json (sin caché) con la versión cargada y, si hay
    // una nueva, borra cachés y service workers viejos y recarga. El service worker v3 ya sirve
    // red primero, así que además cada apertura con internet recibe la última versión publicada.
    let updateChecking = false;
    const checkForAppUpdate = reg => {
      if (updateChecking) return;
      updateChecking = true;
      const finish = () => { updateChecking = false; };
      if (reg && reg.update) { try { reg.update().catch(() => {}); } catch (e) { /* nada */ } }
      fetch('./version.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(j => {
        const v = j && String(j.v || '').trim();
        if (!v || v === APP_VERSION) { finish(); return; }
        const flag = 'forge_force_update_' + v;
        let tries = 0;
        try { tries = Number(localStorage.getItem(flag) || 0); } catch (e) { /* nada */ }
        if (tries >= 2) { finish(); return; }
        try { localStorage.setItem(flag, String(tries + 1)); } catch (e) { /* nada */ }
        const cleanup = [];
        if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistrations) {
          cleanup.push(navigator.serviceWorker.getRegistrations().then(rs => Promise.all(rs.map(r => r.unregister().catch(() => false)))).catch(() => null));
        }
        if (window.caches && window.caches.keys) {
          cleanup.push(window.caches.keys().then(ks => Promise.all(ks.map(k => window.caches.delete(k).catch(() => false)))).catch(() => null));
        }
        Promise.all(cleanup).then(() => { finish(); location.reload(); });
      }).catch(finish);
    };

    // Service worker (solo en contextos seguros: https o localhost)
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
      let reloadedForSw = false;
      const hadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        // Cuando una versión nueva del service worker toma el control, recarga una sola vez
        // para que Forge arranque ya con el código recién publicado. En la primera instalación
        // no se recarga para no interrumpir al usuario.
        if (!hadController || reloadedForSw) return;
        reloadedForSw = true;
        location.reload();
      });
      const registerSW = () => {
        navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(reg => {
          if (reg && reg.waiting) { try { reg.waiting.postMessage('SKIP_WAITING'); } catch (e) { /* nada */ } }
          const check = () => checkForAppUpdate(reg);
          check();
          setInterval(check, 5 * 60 * 1000);
          document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
          window.addEventListener('pageshow', check);
          window.addEventListener('online', check);
        }).catch(err => console.warn('Service worker no registrado:', err));
      };
      if (document.readyState === 'complete') registerSW();
      else window.addEventListener('load', registerSW);
    } else {
      setInterval(() => checkForAppUpdate(null), 5 * 60 * 1000);
    }
  }

  // Puente para js/hevy.js (sincronización con la API de Hevy)
  window.ForgeApp = {
    getData: () => data,
    getState: () => state,
    allExercises: () => allExercises(),
    getExercise: id => getExercise(id),
    rebuildIndex: () => rebuildIndex(),
    commit: () => { rebuildIndex(); saveData(true); render(); },
    save: () => { saveData(true); },
    syncFinished: (res, err) => syncFinished(res, err),
    toast: msg => toast(msg),
    render: () => render()
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
