// language: JavaScript, file: js/exercises.js, target: browser (Forge PWA)
// Catálogo base de músculos, equipamiento y ejercicios. Sin dependencias.
(function () {
  window.FORGE_MUSCLES = [
    { id: 'chest', name: 'Pecho', color: '#FF7A59' },
    { id: 'back', name: 'Espalda', color: '#5CA8FF' },
    { id: 'shoulders', name: 'Hombros', color: '#F5C451' },
    { id: 'biceps', name: 'Bíceps', color: '#B794FF' },
    { id: 'triceps', name: 'Tríceps', color: '#6EE7D8' },
    { id: 'quads', name: 'Cuádriceps', color: '#FF5FA2' },
    { id: 'hamstrings', name: 'Isquiotibiales', color: '#F59E0B' },
    { id: 'glutes', name: 'Glúteos', color: '#E879F9' },
    { id: 'calves', name: 'Gemelos', color: '#34D399' },
    { id: 'core', name: 'Core', color: '#A3E635' },
    { id: 'forearms', name: 'Antebrazos', color: '#38BDF8' },
    { id: 'fullbody', name: 'Cuerpo completo', color: '#FACC15' },
    { id: 'cardio', name: 'Cardio', color: '#FB7185' }
  ];

  window.FORGE_EQUIPMENT = ['Barra', 'Mancuernas', 'Máquina', 'Polea', 'Peso corporal', 'Kettlebell', 'Banda elástica', 'Otro'];

  window.FORGE_EXERCISES = [
    // Pecho
    { id: 'barbell-bench-press', name: 'Press de banca con barra', muscle: 'chest', equipment: 'Barra' },
    { id: 'incline-barbell-bench-press', name: 'Press de banca inclinado con barra', muscle: 'chest', equipment: 'Barra' },
    { id: 'decline-barbell-bench-press', name: 'Press de banca declinado con barra', muscle: 'chest', equipment: 'Barra' },
    { id: 'dumbbell-bench-press', name: 'Press de banca con mancuernas', muscle: 'chest', equipment: 'Mancuernas' },
    { id: 'incline-dumbbell-press', name: 'Press inclinado con mancuernas', muscle: 'chest', equipment: 'Mancuernas' },
    { id: 'decline-dumbbell-press', name: 'Press declinado con mancuernas', muscle: 'chest', equipment: 'Mancuernas' },
    { id: 'dumbbell-fly', name: 'Aperturas con mancuernas', muscle: 'chest', equipment: 'Mancuernas' },
    { id: 'incline-dumbbell-fly', name: 'Aperturas inclinadas con mancuernas', muscle: 'chest', equipment: 'Mancuernas' },
    { id: 'cable-crossover', name: 'Cruces en polea', muscle: 'chest', equipment: 'Polea' },
    { id: 'low-cable-crossover', name: 'Cruces en polea baja', muscle: 'chest', equipment: 'Polea' },
    { id: 'pec-deck', name: 'Pec deck', muscle: 'chest', equipment: 'Máquina' },
    { id: 'machine-chest-press', name: 'Press de pecho en máquina', muscle: 'chest', equipment: 'Máquina' },
    { id: 'incline-machine-press', name: 'Press inclinado en máquina', muscle: 'chest', equipment: 'Máquina' },
    { id: 'push-up', name: 'Flexiones', muscle: 'chest', equipment: 'Peso corporal' },
    { id: 'chest-dip', name: 'Fondos para pecho', muscle: 'chest', equipment: 'Peso corporal' },
    { id: 'dumbbell-pullover', name: 'Pullover con mancuerna', muscle: 'chest', equipment: 'Mancuernas' },

    // Espalda
    { id: 'deadlift', name: 'Peso muerto', muscle: 'back', equipment: 'Barra' },
    { id: 'barbell-row', name: 'Remo con barra', muscle: 'back', equipment: 'Barra' },
    { id: 'pendlay-row', name: 'Remo Pendlay', muscle: 'back', equipment: 'Barra' },
    { id: 't-bar-row', name: 'Remo en T', muscle: 'back', equipment: 'Barra' },
    { id: 'seated-cable-row', name: 'Remo sentado en polea', muscle: 'back', equipment: 'Polea' },
    { id: 'lat-pulldown', name: 'Jalón al pecho', muscle: 'back', equipment: 'Polea' },
    { id: 'close-grip-lat-pulldown', name: 'Jalón al pecho agarre cerrado', muscle: 'back', equipment: 'Polea' },
    { id: 'pull-up', name: 'Dominadas', muscle: 'back', equipment: 'Peso corporal' },
    { id: 'chin-up', name: 'Dominadas supinas', muscle: 'back', equipment: 'Peso corporal' },
    { id: 'single-arm-dumbbell-row', name: 'Remo con mancuerna a una mano', muscle: 'back', equipment: 'Mancuernas' },
    { id: 'chest-supported-row', name: 'Remo con apoyo en pecho', muscle: 'back', equipment: 'Mancuernas' },
    { id: 'straight-arm-pulldown', name: 'Pullover en polea', muscle: 'back', equipment: 'Polea' },
    { id: 'machine-seated-row', name: 'Remo sentado en máquina', muscle: 'back', equipment: 'Máquina' },
    { id: 'rack-pull', name: 'Peso muerto desde rack', muscle: 'back', equipment: 'Barra' },
    { id: 'barbell-shrug', name: 'Encogimientos con barra', muscle: 'back', equipment: 'Barra' },
    { id: 'dumbbell-shrug', name: 'Encogimientos con mancuernas', muscle: 'back', equipment: 'Mancuernas' },
    { id: 'good-morning', name: 'Buenos días', muscle: 'back', equipment: 'Barra' },
    { id: 'inverted-row', name: 'Remo invertido', muscle: 'back', equipment: 'Peso corporal' },
    { id: 'single-arm-cable-row', name: 'Remo a una mano en polea', muscle: 'back', equipment: 'Polea' },

    // Hombros
    { id: 'overhead-press', name: 'Press militar de pie', muscle: 'shoulders', equipment: 'Barra' },
    { id: 'seated-barbell-shoulder-press', name: 'Press de hombros sentado con barra', muscle: 'shoulders', equipment: 'Barra' },
    { id: 'seated-dumbbell-shoulder-press', name: 'Press de hombros con mancuernas', muscle: 'shoulders', equipment: 'Mancuernas' },
    { id: 'arnold-press', name: 'Press Arnold', muscle: 'shoulders', equipment: 'Mancuernas' },
    { id: 'dumbbell-lateral-raise', name: 'Elevaciones laterales con mancuernas', muscle: 'shoulders', equipment: 'Mancuernas' },
    { id: 'cable-lateral-raise', name: 'Elevaciones laterales en polea', muscle: 'shoulders', equipment: 'Polea' },
    { id: 'machine-lateral-raise', name: 'Elevaciones laterales en máquina', muscle: 'shoulders', equipment: 'Máquina' },
    { id: 'front-raise', name: 'Elevaciones frontales', muscle: 'shoulders', equipment: 'Mancuernas' },
    { id: 'reverse-fly-dumbbell', name: 'Pájaros con mancuernas', muscle: 'shoulders', equipment: 'Mancuernas' },
    { id: 'rear-delt-cable-fly', name: 'Pájaros en polea', muscle: 'shoulders', equipment: 'Polea' },
    { id: 'face-pull', name: 'Face pull', muscle: 'shoulders', equipment: 'Polea' },
    { id: 'upright-row', name: 'Remo al mentón', muscle: 'shoulders', equipment: 'Barra' },
    { id: 'landmine-press', name: 'Press landmine', muscle: 'shoulders', equipment: 'Barra' },
    { id: 'pike-push-up', name: 'Flexiones pike', muscle: 'shoulders', equipment: 'Peso corporal' },

    // Bíceps
    { id: 'barbell-curl', name: 'Curl con barra', muscle: 'biceps', equipment: 'Barra' },
    { id: 'ez-bar-curl', name: 'Curl con barra Z', muscle: 'biceps', equipment: 'Barra' },
    { id: 'dumbbell-curl', name: 'Curl con mancuernas', muscle: 'biceps', equipment: 'Mancuernas' },
    { id: 'hammer-curl', name: 'Curl martillo', muscle: 'biceps', equipment: 'Mancuernas' },
    { id: 'incline-dumbbell-curl', name: 'Curl inclinado con mancuernas', muscle: 'biceps', equipment: 'Mancuernas' },
    { id: 'preacher-curl', name: 'Curl en banco Scott', muscle: 'biceps', equipment: 'Barra' },
    { id: 'cable-curl', name: 'Curl en polea', muscle: 'biceps', equipment: 'Polea' },
    { id: 'concentration-curl', name: 'Curl concentrado', muscle: 'biceps', equipment: 'Mancuernas' },
    { id: 'spider-curl', name: 'Curl araña', muscle: 'biceps', equipment: 'Mancuernas' },
    { id: 'reverse-curl', name: 'Curl inverso', muscle: 'biceps', equipment: 'Barra' },

    // Tríceps
    { id: 'close-grip-bench-press', name: 'Press de banca agarre cerrado', muscle: 'triceps', equipment: 'Barra' },
    { id: 'triceps-pushdown', name: 'Extensión de tríceps en polea', muscle: 'triceps', equipment: 'Polea' },
    { id: 'rope-pushdown', name: 'Extensión de tríceps con cuerda', muscle: 'triceps', equipment: 'Polea' },
    { id: 'overhead-cable-triceps-extension', name: 'Extensión de tríceps sobre la cabeza', muscle: 'triceps', equipment: 'Polea' },
    { id: 'skull-crusher', name: 'Press francés', muscle: 'triceps', equipment: 'Barra' },
    { id: 'triceps-dip', name: 'Fondos en paralelas', muscle: 'triceps', equipment: 'Peso corporal' },
    { id: 'dumbbell-overhead-triceps-extension', name: 'Extensión de tríceps con mancuerna', muscle: 'triceps', equipment: 'Mancuernas' },
    { id: 'single-arm-pushdown', name: 'Extensión de tríceps a una mano', muscle: 'triceps', equipment: 'Polea' },
    { id: 'bench-dip', name: 'Fondos en banco', muscle: 'triceps', equipment: 'Peso corporal' },
    { id: 'triceps-kickback', name: 'Patada de tríceps', muscle: 'triceps', equipment: 'Mancuernas' },

    // Cuádriceps
    { id: 'back-squat', name: 'Sentadilla trasera', muscle: 'quads', equipment: 'Barra' },
    { id: 'front-squat', name: 'Sentadilla frontal', muscle: 'quads', equipment: 'Barra' },
    { id: 'hack-squat', name: 'Hack squat', muscle: 'quads', equipment: 'Máquina' },
    { id: 'leg-press', name: 'Prensa de piernas', muscle: 'quads', equipment: 'Máquina' },
    { id: 'goblet-squat', name: 'Sentadilla copa', muscle: 'quads', equipment: 'Mancuernas' },
    { id: 'bulgarian-split-squat', name: 'Sentadilla búlgara', muscle: 'quads', equipment: 'Mancuernas' },
    { id: 'walking-lunge', name: 'Zancadas caminando', muscle: 'quads', equipment: 'Mancuernas' },
    { id: 'leg-extension', name: 'Extensión de piernas', muscle: 'quads', equipment: 'Máquina' },
    { id: 'smith-machine-squat', name: 'Sentadilla en máquina Smith', muscle: 'quads', equipment: 'Máquina' },
    { id: 'barbell-step-up', name: 'Subidas al cajón con barra', muscle: 'quads', equipment: 'Barra' },
    { id: 'bodyweight-squat', name: 'Sentadilla con peso corporal', muscle: 'quads', equipment: 'Peso corporal' },
    { id: 'sissy-squat', name: 'Sissy squat', muscle: 'quads', equipment: 'Peso corporal' },

    // Isquiotibiales
    { id: 'romanian-deadlift', name: 'Peso muerto rumano', muscle: 'hamstrings', equipment: 'Barra' },
    { id: 'stiff-leg-deadlift', name: 'Peso muerto piernas rígidas', muscle: 'hamstrings', equipment: 'Barra' },
    { id: 'seated-leg-curl', name: 'Curl femoral sentado', muscle: 'hamstrings', equipment: 'Máquina' },
    { id: 'lying-leg-curl', name: 'Curl femoral acostado', muscle: 'hamstrings', equipment: 'Máquina' },
    { id: 'nordic-curl', name: 'Curl nórdico', muscle: 'hamstrings', equipment: 'Peso corporal' },
    { id: 'single-leg-rdl', name: 'Peso muerto rumano a una pierna', muscle: 'hamstrings', equipment: 'Mancuernas' },

    // Glúteos
    { id: 'barbell-hip-thrust', name: 'Hip thrust con barra', muscle: 'glutes', equipment: 'Barra' },
    { id: 'glute-bridge', name: 'Puente de glúteo', muscle: 'glutes', equipment: 'Peso corporal' },
    { id: 'cable-kickback', name: 'Patada de glúteo en polea', muscle: 'glutes', equipment: 'Polea' },
    { id: 'sumo-deadlift', name: 'Peso muerto sumo', muscle: 'glutes', equipment: 'Barra' },
    { id: 'kettlebell-swing', name: 'Swing con kettlebell', muscle: 'glutes', equipment: 'Kettlebell' },
    { id: 'hip-abduction-machine', name: 'Abducción de cadera en máquina', muscle: 'glutes', equipment: 'Máquina' },
    { id: 'cable-pull-through', name: 'Pull through en polea', muscle: 'glutes', equipment: 'Polea' },

    // Gemelos
    { id: 'standing-calf-raise', name: 'Elevación de gemelos de pie', muscle: 'calves', equipment: 'Máquina' },
    { id: 'seated-calf-raise', name: 'Elevación de gemelos sentado', muscle: 'calves', equipment: 'Máquina' },
    { id: 'leg-press-calf-raise', name: 'Elevación de gemelos en prensa', muscle: 'calves', equipment: 'Máquina' },
    { id: 'donkey-calf-raise', name: 'Elevación de gemelos tipo burro', muscle: 'calves', equipment: 'Máquina' },
    { id: 'single-leg-calf-raise', name: 'Elevación de gemelos a una pierna', muscle: 'calves', equipment: 'Mancuernas' },

    // Core
    { id: 'plank', name: 'Plancha', muscle: 'core', equipment: 'Peso corporal' },
    { id: 'hanging-leg-raise', name: 'Elevación de piernas colgado', muscle: 'core', equipment: 'Peso corporal' },
    { id: 'cable-crunch', name: 'Crunch en polea', muscle: 'core', equipment: 'Polea' },
    { id: 'crunch', name: 'Crunch', muscle: 'core', equipment: 'Peso corporal' },
    { id: 'russian-twist', name: 'Giro ruso', muscle: 'core', equipment: 'Mancuernas' },
    { id: 'ab-wheel-rollout', name: 'Rueda abdominal', muscle: 'core', equipment: 'Otro' },
    { id: 'decline-sit-up', name: 'Abdominales en banco declinado', muscle: 'core', equipment: 'Peso corporal' },
    { id: 'bicycle-crunch', name: 'Crunch bicicleta', muscle: 'core', equipment: 'Peso corporal' },
    { id: 'hollow-body-hold', name: 'Hollow body', muscle: 'core', equipment: 'Peso corporal' },
    { id: 'side-plank', name: 'Plancha lateral', muscle: 'core', equipment: 'Peso corporal' },
    { id: 'captain-chair-leg-raise', name: 'Elevación de piernas en silla del capitán', muscle: 'core', equipment: 'Peso corporal' },
    { id: 'dead-bug', name: 'Bicho muerto', muscle: 'core', equipment: 'Peso corporal' },
    { id: 'pallof-press', name: 'Press Pallof', muscle: 'core', equipment: 'Polea' },
    { id: 'cable-woodchopper', name: 'Leñador en polea', muscle: 'core', equipment: 'Polea' },

    // Antebrazos
    { id: 'wrist-curl', name: 'Curl de muñeca', muscle: 'forearms', equipment: 'Barra' },
    { id: 'reverse-wrist-curl', name: 'Curl de muñeca inverso', muscle: 'forearms', equipment: 'Barra' },
    { id: 'farmers-carry', name: 'Paseo del granjero', muscle: 'forearms', equipment: 'Mancuernas' },
    { id: 'dead-hang', name: 'Colgado muerto', muscle: 'forearms', equipment: 'Peso corporal' },

    // Cuerpo completo y cardio
    { id: 'burpee', name: 'Burpees', muscle: 'fullbody', equipment: 'Peso corporal' },
    { id: 'kettlebell-clean-and-press', name: 'Clean and press con kettlebell', muscle: 'fullbody', equipment: 'Kettlebell' },
    { id: 'thruster', name: 'Thruster con barra', muscle: 'fullbody', equipment: 'Barra' },
    { id: 'sled-push', name: 'Empuje de trineo', muscle: 'fullbody', equipment: 'Otro' },
    { id: 'battle-ropes', name: 'Battle ropes', muscle: 'fullbody', equipment: 'Otro' },
    { id: 'rowing-machine', name: 'Remo ergómetro', muscle: 'cardio', equipment: 'Máquina' },
    { id: 'treadmill-run', name: 'Cinta de correr', muscle: 'cardio', equipment: 'Máquina' },
    { id: 'stationary-bike', name: 'Bicicleta estática', muscle: 'cardio', equipment: 'Máquina' },
    { id: 'stair-master', name: 'Escaladora', muscle: 'cardio', equipment: 'Máquina' },
    { id: 'jump-rope', name: 'Salto de cuerda', muscle: 'cardio', equipment: 'Otro' },
    { id: 'mountain-climber', name: 'Mountain climbers', muscle: 'cardio', equipment: 'Peso corporal' },
    { id: 'elliptical', name: 'Elíptica', muscle: 'cardio', equipment: 'Máquina' }
  ];
})();
