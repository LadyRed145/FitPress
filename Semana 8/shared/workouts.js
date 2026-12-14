export const workouts = [{
  id: 'strength-total',
  nutritionTip: {
    "title": "Energía y recuperación muscular",
    "advice": "Incluye arroz o pan integral y una fuente de proteína como huevo, pollo o tofu en una comida cercana a la sesión. Después, bebe agua y vuelve a tu alimentación habitual."
  },
  title: 'Fuerza Total',
  duration: 45,
  category: 'Fuerza',
  level: 'Intermedio',
  calories: 320,
  image: '/images/workouts/strength.webp',
  detailImage: '/images/workouts/detail-strength.webp',
  description: 'Trabaja todo tu cuerpo con una rutina completa para mejorar tu resistencia, fuerza general y control técnico.',
  benefits: ['Potencia el tren superior e inferior', 'Mejora la postura y la estabilidad', 'Aumenta la resistencia muscular'],
  muscles: ['Pecho', 'Espalda', 'Hombros', 'Core', 'Piernas'],
  exercises: [{
    name: 'Sentadillas goblet',
    reps: '4 × 10'
  }, {
    name: 'Press de pecho',
    reps: '4 × 12'
  }, {
    name: 'Remo con mancuerna',
    reps: '3 × 12'
  }, {
    name: 'Plancha frontal',
    reps: '3 × 40 s'
  }]
}, {
  id: 'hiit-express',
  nutritionTip: {
    "title": "Combustible fácil de digerir",
    "advice": "Si tienes hambre antes del circuito, prueba una banana o una tostada. Evita una comida muy abundante justo antes de los intervalos; toma agua durante las pausas."
  },
  title: 'HIIT Express',
  duration: 30,
  category: 'HIIT',
  level: 'Avanzado',
  calories: 410,
  image: '/images/workouts/hiit.webp',
  detailImage: '/images/workouts/hiit.webp',
  description: 'Rutina de alta intensidad para elevar el pulso, mejorar la capacidad cardiovascular y quemar calorías en poco tiempo.',
  benefits: ['Alto gasto energético', 'Mejora la resistencia cardiovascular', 'Entrenamiento breve y potente'],
  muscles: ['Piernas', 'Core', 'Glúteos'],
  exercises: [{
    name: 'Burpees',
    reps: '4 × 12'
  }, {
    name: 'Mountain climbers',
    reps: '4 × 30 s'
  }, {
    name: 'Jump squats',
    reps: '4 × 15'
  }, {
    name: 'Skaters',
    reps: '4 × 20'
  }]
}, {
  id: 'yoga-flow',
  nutritionTip: {
    "title": "Comodidad durante el movimiento",
    "advice": "Si necesitas comer antes de la práctica, elige una colación ligera, como fruta o yogur si lo toleras. Deja tiempo para digerir comidas grandes y mantente hidratado."
  },
  title: 'Yoga Flow',
  duration: 40,
  category: 'Flexibilidad',
  level: 'Principiante',
  calories: 160,
  image: '/images/workouts/yoga.webp',
  detailImage: '/images/workouts/yoga.webp',
  description: 'Sesión fluida para ganar movilidad, flexibilidad y una mejor conexión entre respiración, cuerpo y foco.',
  benefits: ['Reduce la tensión muscular', 'Mejora la movilidad articular', 'Aporta calma y enfoque'],
  muscles: ['Espalda', 'Cadera', 'Isquiotibiales'],
  exercises: [{
    name: 'Saludo al sol',
    reps: '5 rondas'
  }, {
    name: 'Postura del guerrero',
    reps: '3 × 30 s'
  }, {
    name: 'Perro boca abajo',
    reps: '3 × 30 s'
  }, {
    name: 'Estiramiento de cadera',
    reps: '2 × 45 s'
  }]
}, {
  id: 'cycling-pro',
  nutritionTip: {
    "title": "Energía para mantener el ritmo",
    "advice": "Una comida con avena o pan integral y fruta antes de pedalear puede aportar carbohidratos. Para esta sesión de 50 minutos, el agua suele ser suficiente durante el ejercicio."
  },
  title: 'Cycling Pro',
  duration: 50,
  category: 'Cardio',
  level: 'Intermedio',
  calories: 380,
  image: '/images/workouts/cycling.webp',
  detailImage: '/images/workouts/cycling.webp',
  description: 'Trabajo cardiovascular sostenido con cambios de ritmo para reforzar la resistencia y el control del esfuerzo.',
  benefits: ['Fortalece la resistencia', 'Ayuda al control del ritmo', 'Entrena sin impacto excesivo'],
  muscles: ['Cuádriceps', 'Glúteos', 'Pantorrillas'],
  exercises: [{
    name: 'Calentamiento progresivo',
    reps: '8 min'
  }, {
    name: 'Intervalos intensos',
    reps: '6 × 2 min'
  }, {
    name: 'Recuperación activa',
    reps: '5 × 90 s'
  }, {
    name: 'Enfriamiento',
    reps: '6 min'
  }]
}, {
  "id": "pierna-power",
  nutritionTip: {
    "title": "Recupera después del trabajo de piernas",
    "advice": "Después de entrenar, combina una fuente de carbohidratos, como papas, con proteína, como lentejas o pescado, en tu siguiente comida. Ayuda a reponer energía y aporta nutrientes para la recuperación."
  },
  "title": "Pierna Power",
  "duration": 40,
  "category": "Fuerza",
  "level": "Intermedio",
  "calories": 280,
  "image": "/images/workouts/pierna-power.webp",
  "detailImage": "/images/workouts/pierna-power.webp",
  "description": "Sentadillas y trabajo controlado de tren inferior.",
  "benefits": ["Fortalecimiento del tren inferior", "Control y estabilidad"],
  "muscles": ["Cuádriceps", "Glúteos", "Isquiotibiales"],
  "exercises": [{
    "name": "Calentamiento dinámico",
    "reps": "5 min"
  }, {
    "name": "Sentadilla con barra",
    "reps": "3 × 10"
  }, {
    "name": "Zancadas",
    "reps": "3 × 10 por lado"
  }, {
    "name": "Puente de glúteos",
    "reps": "3 × 12"
  }, {
    "name": "Vuelta a la calma",
    "reps": "5 min"
  }]
}, {
  "id": "upper-strength",
  nutritionTip: {
    "title": "Proteína repartida durante el día",
    "advice": "Acompaña tu entrenamiento de fuerza con comidas que incluyan proteína, por ejemplo huevos, yogur natural o legumbres, además de carbohidratos y verduras. No necesitas suplementos para realizar esta rutina."
  },
  "title": "Upper Strength",
  "duration": 45,
  "category": "Fuerza",
  "level": "Intermedio",
  "calories": 300,
  "image": "/images/workouts/upper-strength.webp",
  "detailImage": "/images/workouts/upper-strength.webp",
  "description": "Rutina enfocada en empuje y tracción del tren superior.",
  "benefits": ["Fortalecimiento muscular", "Control del movimiento"],
  "muscles": ["Pecho", "Espalda", "Hombros", "Brazos"],
  "exercises": [{
    "name": "Calentamiento de hombros",
    "reps": "5 min"
  }, {
    "name": "Press inclinado con mancuernas",
    "reps": "3 × 10"
  }, {
    "name": "Remo sentado",
    "reps": "3 × 12"
  }, {
    "name": "Press de hombros",
    "reps": "3 × 10"
  }, {
    "name": "Estiramientos suaves",
    "reps": "5 min"
  }]
}, {
  "id": "running-boost",
  nutritionTip: {
    "title": "Corre con el estómago cómodo",
    "advice": "Si necesitas una colación previa, una fruta o una tostada puede ser práctica. Evita probar alimentos nuevos justo antes de correr y bebe agua según tu sed."
  },
  "title": "Running Boost",
  "duration": 30,
  "category": "Cardio",
  "level": "Principiante",
  "calories": 230,
  "image": "/images/workouts/running-boost.webp",
  "detailImage": "/images/workouts/running-boost.webp",
  "description": "Sesión de caminata y carrera con cambios suaves de ritmo.",
  "benefits": ["Resistencia cardiovascular", "Control del ritmo"],
  "muscles": ["Piernas", "Glúteos", "Pantorrillas"],
  "exercises": [{
    "name": "Caminata",
    "reps": "5 min"
  }, {
    "name": "Trote y caminata alternados",
    "reps": "5 × 4 min"
  }, {
    "name": "Caminata suave",
    "reps": "5 min"
  }]
}, {
  "id": "cardio-endurance",
  nutritionTip: {
    "title": "Combustible para el remo",
    "advice": "Incluye carbohidratos como avena o arroz en una comida previa. Después del remo, una colación de yogur con fruta o una comida equilibrada puede ayudar a recuperar energía."
  },
  "title": "Cardio Endurance",
  "duration": 40,
  "category": "Cardio",
  "level": "Intermedio",
  "calories": 310,
  "image": "/images/workouts/cardio-endurance.webp",
  "detailImage": "/images/workouts/cardio-endurance.webp",
  "description": "Trabajo continuo de remo con intervalos moderados.",
  "benefits": ["Resistencia cardiovascular", "Coordinación"],
  "muscles": ["Espalda", "Piernas", "Core"],
  "exercises": [{
    "name": "Remo suave",
    "reps": "5 min"
  }, {
    "name": "Remo moderado",
    "reps": "3 × 8 min"
  }, {
    "name": "Recuperación entre bloques",
    "reps": "2 × 3 min"
  }, {
    "name": "Vuelta a la calma",
    "reps": "5 min"
  }]
}, {
  "id": "mobility-flow",
  nutritionTip: {
    "title": "Hidratación y alimentación habitual",
    "advice": "Para una sesión corta de movilidad normalmente no necesitas alimentos deportivos. Bebe agua y, si tienes hambre, elige una colación pequeña como una fruta."
  },
  "title": "Mobility Flow",
  "duration": 25,
  "category": "Flexibilidad",
  "level": "Principiante",
  "calories": 90,
  "image": "/images/workouts/mobility-flow.webp",
  "detailImage": "/images/workouts/mobility-flow.webp",
  "description": "Movilidad activa de caderas, hombros y columna.",
  "benefits": ["Movilidad articular", "Control corporal"],
  "muscles": ["Caderas", "Espalda", "Hombros"],
  "exercises": [{
    "name": "Movilidad cervical suave",
    "reps": "3 min"
  }, {
    "name": "Rotación torácica",
    "reps": "2 × 8 por lado"
  }, {
    "name": "Zancada de movilidad",
    "reps": "2 × 8 por lado"
  }, {
    "name": "Movilidad de tobillo",
    "reps": "2 × 10 por lado"
  }]
}, {
  "id": "deep-stretch",
  nutritionTip: {
    "title": "Prioriza la comodidad digestiva",
    "advice": "Evita iniciar los estiramientos inmediatamente después de una comida grande si te resulta incómodo. Mantén una alimentación variada e hidratación habitual; ningún alimento mejora por sí solo la flexibilidad."
  },
  "title": "Deep Stretch",
  "duration": 30,
  "category": "Flexibilidad",
  "level": "Principiante",
  "calories": 105,
  "image": "/images/workouts/deep-stretch.webp",
  "detailImage": "/images/workouts/deep-stretch.webp",
  "description": "Estiramientos progresivos sin forzar el rango de movimiento.",
  "benefits": ["Flexibilidad", "Relajación muscular"],
  "muscles": ["Isquiotibiales", "Cadera", "Espalda"],
  "exercises": [{
    "name": "Respiración y calentamiento",
    "reps": "5 min"
  }, {
    "name": "Estiramiento de isquiotibiales",
    "reps": "3 × 30 s por lado"
  }, {
    "name": "Estiramiento de cadera",
    "reps": "3 × 30 s por lado"
  }, {
    "name": "Postura del niño",
    "reps": "3 × 45 s"
  }]
}, {
  "id": "full-body-burn",
  nutritionTip: {
    "title": "Recarga tras el circuito",
    "advice": "Una comida con quinoa o arroz, verduras y una fuente de proteína, como pollo o garbanzos, aporta nutrientes para recuperar energía y apoyar la recuperación muscular."
  },
  "title": "Full Body Burn",
  "duration": 35,
  "category": "HIIT",
  "level": "Intermedio",
  "calories": 330,
  "image": "/images/workouts/full-body-burn.webp",
  "detailImage": "/images/workouts/full-body-burn.webp",
  "description": "Circuito de cuerpo completo con intervalos de actividad y recuperación.",
  "benefits": ["Resistencia muscular", "Capacidad cardiovascular"],
  "muscles": ["Core", "Glúteos", "Piernas", "Hombros"],
  "exercises": [{
    "name": "Calentamiento",
    "reps": "5 min"
  }, {
    "name": "Balanceo con pesa rusa",
    "reps": "3 × 12"
  }, {
    "name": "Sentadillas sin carga",
    "reps": "3 × 15"
  }, {
    "name": "Marcha rápida",
    "reps": "3 × 45 s"
  }, {
    "name": "Recuperación y movilidad",
    "reps": "5 min"
  }]
}, {
  "id": "tabata-x",
  nutritionTip: {
    "title": "Energía sin pesadez",
    "advice": "Si llegas con hambre, una colación pequeña de carbohidratos como fruta puede ser útil antes de los intervalos. Para 20 minutos de actividad, suele bastar agua; no hace falta una bebida energética."
  },
  "title": "Tabata X",
  "duration": 20,
  "category": "HIIT",
  "level": "Avanzado",
  "calories": 200,
  "image": "/images/workouts/tabata-x.webp",
  "detailImage": "/images/workouts/tabata-x.webp",
  "description": "Intervalos cortos de alta intensidad con descansos programados.",
  "benefits": ["Capacidad cardiovascular", "Coordinación"],
  "muscles": ["Core", "Piernas", "Hombros"],
  "exercises": [{
    "name": "Calentamiento",
    "reps": "5 min"
  }, {
    "name": "Mountain climbers",
    "reps": "8 × 20 s / 10 s descanso"
  }, {
    "name": "Sentadillas rápidas",
    "reps": "8 × 20 s / 10 s descanso"
  }, {
    "name": "Jumping jacks",
    "reps": "8 × 20 s / 10 s descanso"
  }, {
    "name": "Vuelta a la calma",
    "reps": "3 min"
  }]
}];
export const catalog = workouts.map(({
  id,
  title,
  duration,
  category,
  level,
  image
}) => ({
  id,
  title,
  duration,
  category,
  level,
  image
}));
export const findWorkout = id => workouts.find(item => item.id === id) ?? null;
