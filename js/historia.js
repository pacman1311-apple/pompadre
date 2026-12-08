/* =========================================================
   LA HISTORIA — textos, fechas, frases de Polaroid y logros.
   Línea de diálogo:  'texto' (narrador)  o  ['Paola', 'texto']
   Fotos: fotos/cap1.jpg, fotos/cap2.jpg … (ver fotos/LEEME.txt)
   ========================================================= */
window.HISTORIA = {
  titulo: 'DE POMPADRES A NOBIAS',
  subtitulo: 'La aventura más rara que terminó siendo la más bonita.',
  dedicatoria: 'Para Fernanda ♥',

  intro: [
    'Para Fernanda.',
    'Esta es nuestra historia, contada como un videojuego.',
    'Juegas como Paola: de SMP, sarcástica, persistente y directa.',
    'Cada casa del pueblo es un capítulo. Y cada capítulo, un minijuego.',
    'START abre la línea de tiempo, el álbum, los recuerdos y los logros.',
    ['Paola', 'Spoiler: todo el mundo sabía que éramos pareja. Todos menos nosotras.']
  ],

  mensajeFinal: [
    'No fue una historia perfecta.',
    'Pero siempre fue nuestra.',
    'Y lo mejor de esta aventura todavía está por jugarse.'
  ],

  // Lo que dice Fernanda en el pueblo según cuántos capítulos van completados
  ferPueblo: [
    ['Fernanda', '¿Vamos a la fiesta de PetroTal? Es la primera casa.'],
    ['Fernanda', 'Desde esa fiesta no paramos de hablar, ¿no?'],
    ['Fernanda', '¿Barranco? No me acuerdo de nada. Nada de nada.'],
    ['Fernanda', 'Gracias por las medicinas. Eres la mejor amiga.'],
    ['Fernanda', 'Perdón si estuve lejos.'],
    ['Fernanda', 'Ya hablamos. Ya entendimos. Creo.'],
    ['Fernanda', '¿Me ayudas con algo? Son solo treinta cositas.'],
    ['Fernanda', '¿Te acuerdas de los vales de Fauna?'],
    ['Fernanda', 'Sí me acuerdo. Ya, ya. Me acuerdo.'],
    ['Fernanda', 'En Chimbote se come mejor. Es un hecho científico.'],
    ['Fernanda', 'Técnicamente dije que sí.'],
    ['Fernanda', 'No toques a Spiderman.'],
    ['Fernanda', 'Dos semanas sin ti fueron eternas.'],
    ['Fernanda', 'Las flores amarillas eran en serio.'],
    ['Fernanda', '¿Quién dejó los platos sin lavar? …Fui yo.'],
    ['Fernanda', 'Gracias por quedarte.'],
    ['Fernanda', 'Esto no es un adiós.'],
    ['Fernanda', 'Lo que sigue todavía no se juega. Pero ya viene.']
  ],

  michi: [
    ['(Tuna te mira.)'],
    [['Tuna', 'Miau.']],
    [['Tuna', 'Miau miau.'], '(Traducción: “¿seguras que son solo amigas?”)']
  ],

  capitulos: [
    {
      id: 'cap1', titulo: 'La Fiesta PetroTal', fecha: 'Diciembre 2025', color: '#f4a7b9',
      juego: 'fiesta', musica: 'https://www.youtube.com/watch?v=zbbT4BRYS2c',
      intro: [['Paola', 'Fiesta de fin de año de PetroTal. Música alta, gente bailando.'], ['Paola', 'Fer está en su mesa, te mandó la señal por IG'], 'Cruza la pista sin chocar con nadie. Cada vez que llegues, cuenta como una escapada.'],
      fin: [['Fernanda', '¿Otra vez acá afuera?'], ['Paola', 'Es que adentro hace calor.'], ['Fernanda', 'Tienes tu vape?.']],
      frase: 'Todo empezó por un vape.',
      recuerdo: 'Nos escapamos varias veces a conversar. Nos llevamos sorprendentemente bien.',
      logro: { nombre: 'Escapista', desc: 'Lograste 6 escapadas en la fiesta.', min: 6 }
    },
    {
      id: 'cap2', titulo: '¿Amigas?', fecha: 'Dic 2025 – Ene 2026', color: '#a8dcc4',
      juego: 'chat', musica: 'https://www.youtube.com/watch?v=il2ck3FzgN8',
      intro: [['Paola', 'Después de la fiesta empezamos a escribirnos.'], ['Paola', 'Todos. Los. Días.'], 'Atrapa los mensajes. Esquiva los 👀 de la gente que ya sospecha.'],
      fin: [['Fernanda', '¿Te diste cuenta de que hablamos todo el día?'], ['Paola', 'Normal. Es lo que hacen las amigas.'], 'Todas las personas a su alrededor: 👀'],
      frase: 'Claramente amigas.',
      recuerdo: 'Chats diarios, horas hablando, tele juntas. Nadie nos creía lo de “solo amigas”.',
      logro: { nombre: '¿Seguras?', desc: 'Completaste ¿Amigas?. Nadie les creyó.', min: 0 }
    },
    {
      id: 'cap3', titulo: 'Operación FOMO', fecha: '11 enero 2026', color: '#c9b8f2',
      juego: 'barranco', musica: 'https://www.youtube.com/watch?v=8YE_vscYRSY',
      intro: ['Madrugada del 11 de enero.', ['Paola', 'Me llega un mensaje de Fernanda: “stoy en barrncoo vn x mi”.'], ['Paola', 'Traducción: toca cruzar Lima desde SMP.'], 'Salta con A. Llega a Barranco.'],
      fin: ['Y al recogerte en Barranco pasó: el primer beso.', 'Al día siguiente…', ['Fernanda', '¿Qué pasó anoche? No me acuerdo de nada.'], ['Paola', 'XDDDDDD KZM']],
      frase: 'Evidencia insuficiente.',
      recuerdo: 'Crucé Lima de madrugada. Hubo un beso. Ella dice que no se acuerda.',
      logro: { nombre: '¿Sí te acuerdas o no?', desc: 'Completaste Operación Barranco.', min: 0 }
    },
    {
      id: 'cap4', titulo: 'Friendzone Simulator', fecha: 'Enero 2026', color: '#f6c28b',
      juego: 'medicinas', musica: 'https://www.youtube.com/watch?v=5ePNO-_2QWM',
      intro: [['Paola', 'Fernanda se enfermó. Yo, enfermera de turno.'], ['Paola', 'Y hace un calor insoportable.'], 'Recoge las 3 cosas de la farmacia, toma agua y llega donde Fernanda antes de derretirte.'],
      fin: [['Fernanda', 'Gracias por venir. Eres la mejor amiga del mundo.'], ['Paola', '(Amiga. Subrayado. En negrita.)'], 'Análisis de la situación: nadie entiende nada.'],
      frase: 'Diagnóstico: señales mixtas.',
      recuerdo: 'Medicinas, calor infernal y un “mejor amiga” que no ayudó a entender nada.',
      logro: { nombre: 'Enfermera de turno', desc: 'Llegaste con 60% de dignidad o más.', min: 60 }
    },
    {
      id: 'cap5', titulo: 'Distancia', fecha: 'Febrero 2026', color: '#a8d8f0',
      juego: 'distancia', musica: 'https://www.youtube.com/watch?v=Tx4aU3VhIsA',
      intro: [['Paola', 'Fer estaba en otras.'], ['Paola', 'Decidí tomar distancia. No por falta de cariño.'], 'Quédate en el anillo: ni tan cerca como para interferir, ni tan lejos como para perderla.'],
      fin: [['Paola', 'No es que no me importes.'], ['Paola', 'Es justo al revés.']],
      frase: 'Nos alejamos un poco.',
      recuerdo: 'A veces querer también significa hacerse a un lado.',
      logro: { nombre: 'Hacerse a un lado', desc: 'Te mantuviste en el anillo 80% del tiempo.', min: 80 }
    },
    {
      id: 'cap6', titulo: 'Error de comunicación', fecha: 'Marzo 2026', color: '#f7a8a8',
      juego: 'malentendido', musica: 'https://www.youtube.com/watch?v=BOkIv3HCxYY',
      intro: [['Paola', 'Volvimos a acercarnos. Y en quincena, una discusión de las grandes.'], ['Paola', 'Varios días casi sin hablar.'], 'Elige bien tus ataques. Pista: las indirectas no funcionan.'],
      fin: [['Fernanda', 'Perdón por cómo me expresé'], ['Paola', 'Perdóname por reaccionar así'], ['Fernanda', 'No quiero perderte'], ['Paola', 'Yo tampoco'], ['Fernanda', 'Abrázame']],
      frase: 'Tocó aprender.',
      recuerdo: 'El jefe se llamaba Malentendido. Se venció hablando.',
      logro: { nombre: 'Comunicación efectiva', desc: 'Venciste a Malentendido en pocos turnos.', min: 80 }
    },
    {
      id: 'cap7', titulo: '¿Me acompañas a comprar?', fecha: 'Abril 2026', color: '#b5e0a0',
      juego: 'baterias', musica: 'https://www.youtube.com/watch?v=M_lOfdR-w4U',
      intro: [['Fernanda', 'Holiii, ¿me ayudas con algo?'], ['Fernanda', 'Necesito 30 tomatodos y 30 baterías portátiles.'], ['Paola', '???'], ['Paola', 'Y esa salvajada?'], ['Fernanda', 'Después te cuento.'], 'Usa la máquina de garra. Mueve, suelta con A.'],
      fin: [['Paola', 'Misión cumplida. Podríamos cargar un pueblo entero.'], ['Fernanda', 'Eres la mejor. No sé qué haría sin ti.'], ['Paola', 'Comprar 29, probablemente.']],
      frase: 'Nadie necesitaba tantas baterías.',
      recuerdo: 'Treinta tomatodos. Treinta baterías. Cero explicaciones.',
      logro: { nombre: 'Nadie necesitaba tantas', desc: 'Juntaste las 30.', min: 30 }
    },
    {
      id: 'cap8', titulo: 'Fauna', fecha: '26 abril 2026', color: '#f2b5d4',
      juego: 'fauna', musica: 'https://www.youtube.com/watch?v=Acm9JBMwnNc',
      intro: [['Paola', 'Semanas antes pasó algo curioso: las dos teníamos una cena para dos.'], ['Paola', 'Conseguidas de formas distintas. Era una señal. O una coincidencia.'], 'Encuentra los pares. Primera cita de verdad.'],
      fin: [['Fernanda', 'No pienses que es una cita #nohomo'], ['Paola', 'Haré demencia yo ahora'], ['Fernanda', 'Un lomito saltado'], ['Paola', 'Llego a la suprema de pollo']],
      frase: 'Esta sí cuenta.',
      recuerdo: 'Dos vales, una mesa para dos en Fauna. Un nuevo comienzo.',
      logro: { nombre: 'Memoria de cita', desc: 'Encontraste los pares con muy pocos intentos.', min: 85 }
    },
    {
      id: 'cap9', titulo: 'Ahora sí se acordó', fecha: '17 mayo 2026', color: '#f4a7b9',
      juego: 'acuerda', musica: 'https://www.youtube.com/watch?v=0WrlItSwEV4',
      intro: ['17 de mayo. Segunda cita. Segundo beso.', ['Paola', 'Pero lo importante pasó el lunes. Fui a verla esperando que vuelva a fingir demencia.'], 'Repite la secuencia. Esta vez, que se acuerde.'],
      fin: [['Paola', 'Ahora me vas a decir que no te acuerdas.'], ['Fernanda', 'Sí me acuerdo.'], '(Sobrias. Sin excusas. Sin demencia.)', ['Paola', 'Ok... ¿Te puedo besar?.'], ['Fernanda', 'Esta cojuda...No preguntes']],
      frase: 'Esta vez fue diferente.',
      recuerdo: 'Un lunes cualquiera, sobrias, sin excusas. Aquí empezó de verdad.',
      logro: { nombre: 'Ahora sí te acuerdas', desc: 'Completaste Ahora sí se acordó.', min: 0 }
    },
    {
      id: 'cap10', titulo: 'Chimbote', fecha: '31 mayo 2026', color: '#a8d8f0',
      juego: 'chimbote', musica: 'https://www.youtube.com/watch?v=7g6LYO2IBQs',
      intro: [['Paola', 'Viaje de cumpleaños. Destino: Chimbote, la tierra de Fernanda.'], ['Fernanda', 'Aquí mando yo.'], 'Lanza con A. Cuando pique, ¡A! Mantén A para recoger sin que se rompa el hilo.'],
      fin: [['Fernanda', 'Pao.'], ['Fernanda', 'Te amo, estoy enamorada de ti.'], ['Paola', 'Y yo burlándome del Mau'], ['Paola', 'Te amo, chiquitita']],
      frase: 'Chimbote lo cambió todo.',
      recuerdo: 'Primer viaje juntas. Primeros te amo. Iniciamos una historia juntas.',
      logro: { nombre: 'Pescadora chimbotana', desc: 'Hiciste 90 puntos pescando.', min: 90 }
    },
    {
      id: 'cap11', titulo: 'La peor pedida del mundo', fecha: '05 junio 2026', color: '#f6d38b',
      juego: 'pedida', musica: 'https://www.youtube.com/watch?v=b_PuF1mXuuE',
      intro: [['Paola', 'Llegó el momento de hacerlo oficial.'], ['Paola', 'Tenía un plan. Más o menos.'], 'Presiona el botón que aparece antes de que se cierre el círculo. Cada fallo mete un “este…” al discurso.'],
      fin: [['Fernanda', 'Me estás jodiendo?'], ['Paola', 'NO :('], 'La evidencia histórica es discutible.'],
      frase: 'Técnicamente funcionó.',
      recuerdo: 'Le pedí que sea mi enamorada. Sigo creyendo que fue una buena desastrosa pedida.',
      logro: { nombre: 'Discurso impecable', desc: 'Dijiste las 12 palabras sin un solo “este…”.', min: 12 }
    },
    {
      id: 'cap12', titulo: 'Los peluches', fecha: 'Julio 2026', color: '#c9b8f2',
      juego: 'peluches', musica: 'https://www.youtube.com/watch?v=LvNARyNrlBo',
      intro: [['Paola', 'Fernanda mandó a hacer dos peluches personalizados.'], ['Paola', 'Yo con la camiseta de la U. Ella de Spiderman.'], 'Encuentra los materiales escondidos en el cuarto. Mueve la lupa y presiona A.'],
      fin: [['Paola', 'Me hiciste con la camiseta de la U.'], ['Fernanda', 'Obvio.'], ['Paola', 'Y tú eres Spiderman.'], ['Fernanda', 'Te gustan?'], ['Paola', 'Me encantan, mi amor.']],
      frase: 'Reliquias nacionales.',
      recuerdo: 'Dos peluches: una hincha de la U y una Spiderman. Objetos legendarios.',
      logro: { nombre: 'Ojo de halcón', desc: 'Encontraste todo con tiempo de sobra.', min: 100 }
    },
    {
      id: 'cap13', titulo: 'Miami', fecha: 'Agosto 2026', color: '#a8dcc4',
      juego: 'miami', musica: 'https://www.youtube.com/watch?v=u-ohlbOx9ek',
      intro: [['Paola', 'Fernanda se fue a Miami.'], ['Paola', 'Fueron dos semanas. Mentira, fueron como dos años.'], 'Vuela de regreso con A. Cada nube que pases es un día menos.'],
      fin: ['Reencuentro.', ['Paola', 'Felices inicios de clases, preciosota'], ['Fernanda', 'Gracias mi amor, ¿Sí vamos a Cochinola?'], ['Paola', 'Obvio que vamos.']],
      frase: 'Dos semanas eternas.',
      recuerdo: 'Dos semanas separadas, un reencuentro, flores y el Festival Cochinola.',
      logro: { nombre: 'Cero turbulencia', desc: 'Volaste los 14 días de regreso.', min: 14 }
    },
    {
      id: 'cap14', titulo: 'Flores amarillas', fecha: 'Septiembre 2026', color: '#f6d38b',
      juego: 'flores', musica: 'https://www.youtube.com/watch?v=G7xdeQtl460',
      intro: [['Paola', 'Septiembre: mes de diferencias, de conversaciones largas y de reconciliaciones.'], 'Junta flores amarillas. No choques contigo misma.'],
      fin: [['Fernanda', 'Toma. Flores amarillas.'], ['Fernanda', 'Para que sepas que, aunque peleemos, te elijo igual.'], ['Paola', 'Me cerraste el hocico defi.']],
      frase: 'Siempre encontramos el camino.',
      recuerdo: 'Un mes difícil que terminó con flores amarillas.',
      logro: { nombre: 'Ramo gigante', desc: 'Juntaste 18 flores.', min: 18 }
    },
    {
      id: 'cap15', titulo: 'Roommates DLC', fecha: 'Octubre 2026', color: '#f7a8a8',
      juego: 'roommates', musica: 'https://www.youtube.com/watch?v=JQX7vEnMyJQ',
      intro: ['¡Nuevo contenido descargable!', 'ROOMMATES DLC: ahora viven juntas.', 'Ordena el depa y prepara Halloween. A Tuna no le pegues.'],
      fin: [['Fernanda', '¿De qué te disfrazaste?'], ['Paola', 'No sé. ¿Y tú?'], ['Fernanda', 'Chucky ft Susy Díaz.'], ['Paola', 'Top'], ['Fernanda', 'Vao a Seven soups']],
      frase: 'DLC desbloqueado.',
      recuerdo: 'Empezamos a vivir juntas. Halloween con outfits cuestionables y cero coordinación.',
      logro: { nombre: 'Roommate del año', desc: 'Hiciste 40 puntos ordenando.', min: 40 }
    },
    {
      id: 'cap16', titulo: 'Los días difíciles', fecha: 'Noviembre 2026', color: '#b8b0d8',
      juego: 'dificiles', musica: 'https://www.youtube.com/watch?v=wswNX2_5YTs',
      intro: [['Paola', 'Noviembre empezó con mi cumpleaños.'], ['Paola', 'Después llegaron días muy difíciles. Mamá Armida ya no está con nosotros, la persona más importante para ella'], ['Paola', 'Y ese mes, Fer renunciaba a la chamba.'], 'Junta las luces, con calma. Después, ve con ella.'],
      fin: [['Fernanda', 'No sé cómo hacer esto.'], ['Paola', 'No tienes que saberlo.'], ['Paola', 'Solo no lo hagas sola.']],
      frase: 'Juntas en los días difíciles.',
      recuerdo: 'Hay días que no se arreglan. Se acompañan.',
      logro: null
    },
    {
      id: 'cap17', titulo: 'Work and Travel', fecha: 'Diciembre 2026', color: '#a8d8f0',
      juego: 'maleta', musica: 'https://www.youtube.com/watch?v=zxTWDCLMEmc', final: true,
      intro: [['Paola', 'Fernanda se va al extranjero. Una nueva etapa.'], ['Paola', 'Primero, hay que cerrar esa maleta.'], 'Detén cada fila con A. Lo que no encaje, se queda.'],
      fin: [['Fernanda', '¿Me vas a extrañar?'], ['Paola', 'No.'], ['Fernanda', 'Paola.'], ['Paola', 'Obvio que sí. Todos los días.'], ['Fernanda', 'Esto no es un adiós.'], ['Paola', 'Es un hasta luego.']],
      frase: 'Solo es un hasta luego.',
      recuerdo: 'Una maleta que no cerraba y un aeropuerto que no fue un adiós.',
      logro: { nombre: 'Maleta Tetris', desc: 'Llenaste la maleta completa.', min: 8 }
    },
    { id: 'cap18', titulo: '???', musica: 'assets/music/cap18.mp3', fecha: 'Próximamente', color: '#d8d0e0', bloqueo: 'Se desbloquea cuando Fernanda vuelva a Perú.' },
    { id: 'cap19', titulo: '???', musica: 'assets/music/cap19.mp3', fecha: 'Próximamente', color: '#d8d0e0', bloqueo: 'Se desbloquea con nuestra mudanza.' },
    { id: 'cap20', titulo: '???', musica: 'assets/music/cap20.mp3', fecha: 'Próximamente', color: '#d8d0e0', bloqueo: 'Se desbloquea en Brasil.' },
    { id: 'cap21', titulo: '???', musica: 'assets/music/cap21.mp3', fecha: 'Próximamente', color: '#d8d0e0', bloqueo: 'Se desbloquea en nuestro concierto.' }
  ],

  secreto: {
    lineas: ['Algo brilla entre los árboles…', ['Paola', 'Si llegaste hasta aquí es porque revisas todo.'], ['Paola', 'Igualita a cuando revisas mis chats.']],
    recuerdo: { id: 'secreto', titulo: 'El rincón secreto', texto: 'Para la que revisa cada esquina.' },
    foto: { id: 'fs', archivo: 'fotos/secreta.jpg', pie: 'Encontrada.', fecha: 'Algún día', titulo: 'Rincón secreto' }
  },

  logros: [
    { id: 'inicio', nombre: 'Primeros pasos', desc: 'Empezaste nuestra historia.', tipo: 'inicio' },
    { id: 'hola', nombre: 'Hola, Fer', desc: 'Hablaste con Fernanda en el pueblo.', tipo: 'flag', f: 'hola' },
    { id: 'temporada', nombre: 'Temporada 1', desc: 'Completaste los 17 capítulos.', tipo: 'cap', cap: 'cap17' },
    { id: 'pasos', nombre: 'Caminante', desc: 'Diste 500 pasos por el pueblo.', tipo: 'pasos', n: 500 },
    { id: 'michi', nombre: 'Amiga de Tuna', desc: 'Le hablaste 3 veces a Tuna.', tipo: 'flag', f: 'michi', n: 3, oculto: true },
    { id: 'secreto', nombre: 'Exploradora', desc: 'Encontraste el rincón secreto.', tipo: 'flag', f: 'secreto', oculto: true },
    { id: 'memoria', nombre: 'Memoria de elefanta', desc: 'Juntaste todos los recuerdos disponibles.', tipo: 'recuerdos' },
    { id: 'album', nombre: 'Álbum lleno', desc: 'Desbloqueaste todas las fotos disponibles.', tipo: 'fotos' }
  ]
};
