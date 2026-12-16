import type { LearnModule } from "../types";

export const LEARN_PART_2: LearnModule[] = [
  {
    moduleId: "reported",
    intro: "Cómo contar lo que alguien dijo, preguntó u ordenó sin repetir sus palabras exactas.",
    blocks: [
      {
        id: "statements",
        title: "Reported statements: retroceder el tiempo",
        rule: "Al contar lo que alguien dijo, el verbo suele **retroceder un tiempo** y cambian pronombres y expresiones de tiempo (today → that day). Con say no se pone persona; con tell sí.",
        pattern: "present → past · past → past perfect · will → would · can → could",
        examples: [
          { en: "“I am tired,” she said. → She said she was tired.", es: "Dijo que estaba cansada." },
          { en: "“I will call you,” he said. → He said he would call me.", es: "Dijo que me llamaría." },
          { en: "He told me that he had finished.", es: "Me dijo que había terminado." },
        ],
        mistake: { wrong: "She said me that she was tired.", right: "She told me that she was tired.", why: "Con persona se usa tell (told me); say va sin persona o con to." },
        practice: "statements",
      },
      {
        id: "questions",
        title: "Reported questions",
        rule: "La pregunta pasa a **orden afirmativo**: sin do / does y sin signo de interrogación. Las preguntas de sí o no se introducen con **if** o **whether**.",
        pattern: "asked + (wh-word / if) + sujeto + verbo",
        examples: [
          { en: "“Where do you live?” → She asked where I lived.", es: "Preguntó dónde vivía." },
          { en: "“Are you ready?” → He asked if I was ready.", es: "Preguntó si estaba listo." },
          { en: "They asked what time the film started.", es: "Preguntaron a qué hora empezaba la película." },
        ],
        mistake: { wrong: "He asked where did I live.", right: "He asked where I lived.", why: "En estilo indirecto no se invierte el orden ni se usa did." },
        practice: "questions-commands",
      },
      {
        id: "commands",
        title: "Órdenes y peticiones",
        rule: "Se cuentan con **told / asked + persona + to + verbo**. Para las negativas, **not to** + verbo.",
        pattern: "told / asked + persona + (not) to + verbo",
        examples: [
          { en: "“Close the door.” → She told me to close the door.", es: "Me dijo que cerrara la puerta." },
          { en: "“Don't be late.” → He asked me not to be late.", es: "Me pidió que no llegara tarde." },
          { en: "The teacher told us to open our books.", es: "La profesora nos dijo que abriéramos los libros." },
        ],
        practice: "questions-commands",
      },
      {
        id: "reporting-verbs",
        title: "Reporting verbs",
        rule: "Muchos verbos resumen lo dicho en una sola palabra y cada uno pide su estructura: **promise / offer / refuse + to + verbo**, **suggest / admit / deny + verbo-ing**, **advise / warn + persona + to + verbo**.",
        pattern: "promised to call · suggested going · advised me to rest",
        examples: [
          { en: "He promised to call me.", es: "Prometió llamarme." },
          { en: "She suggested going home.", es: "Sugirió volver a casa." },
          { en: "The doctor advised me to rest.", es: "El médico me aconsejó descansar." },
        ],
        mistake: { wrong: "He suggested me to go.", right: "He suggested going. / He suggested that I go.", why: "Suggest no admite persona + to + verbo." },
        practice: "reporting-verbs",
      },
    ],
  },
  {
    moduleId: "phrasal",
    intro: "Verbos con partícula (give up, look for…) que son muy frecuentes en el inglés real.",
    blocks: [
      {
        id: "what",
        title: "Qué son los phrasal verbs",
        rule: "Un phrasal verb es un **verbo + partícula** (up, out, on, off…) con un significado propio que no se deduce de las palabras sueltas. Conviene aprenderlos **en frases**, no como traducción palabra por palabra.",
        pattern: "verbo + partícula",
        examples: [
          { en: "Don't give up!", es: "¡No te rindas!" },
          { en: "I'm looking for my keys.", es: "Estoy buscando mis llaves." },
          { en: "Turn off the lights, please.", es: "Apaga las luces, por favor." },
        ],
        practice: "everyday",
      },
      {
        id: "work-study",
        title: "Los de trabajo y estudios",
        rule: "Los más útiles en la oficina o en clase: **hand in** (entregar), **fill in** (rellenar), **find out** (descubrir), **carry on** (continuar), **set up** (montar, configurar), **catch up** (ponerse al día).",
        examples: [
          { en: "Please hand in your homework on Friday.", es: "Entrega los deberes el viernes." },
          { en: "I need to find out the time of the meeting.", es: "Tengo que averiguar la hora de la reunión." },
          { en: "She set up a new company last year.", es: "Montó una empresa nueva el año pasado." },
        ],
        practice: "work-study",
      },
      {
        id: "separable",
        title: "Separables e inseparables",
        rule: "En los **separables** el objeto puede ir en medio: turn the light off / turn off the light. Pero si es un **pronombre**, va siempre en medio: turn **it** off. Los **inseparables** (look after, get on with) nunca se separan.",
        pattern: "turn it off · look after it",
        examples: [
          { en: "Turn it off.", es: "Apágalo." },
          { en: "She looks after her grandmother.", es: "Cuida de su abuela." },
          { en: "I picked the kids up at school.", es: "Recogí a los niños en el cole." },
        ],
        mistake: { wrong: "Turn off it.", right: "Turn it off.", why: "Con un pronombre, el phrasal verb separable se parte siempre." },
        practice: "separable",
      },
    ],
  },
  {
    moduleId: "prepositions",
    intro: "Las preposiciones pequeñas (at, on, in, to…) que cambian el sentido y casi nunca se traducen palabra por palabra.",
    blocks: [
      {
        id: "time",
        title: "At, on, in con el tiempo",
        rule: "**At** para horas y momentos puntuales, **on** para días y fechas, **in** para periodos largos (meses, años, estaciones, partes del día).",
        pattern: "at 6 o'clock · on Monday · in July",
        examples: [
          { en: "The class starts at nine.", es: "La clase empieza a las nueve." },
          { en: "My birthday is on 5 May.", es: "Mi cumpleaños es el 5 de mayo." },
          { en: "I was born in 1998. I work in the morning.", es: "Nací en 1998. Trabajo por la mañana." },
        ],
        mistake: { wrong: "on the morning", right: "in the morning", why: "Las partes del día llevan in (excepto at night)." },
        practice: "time",
      },
      {
        id: "place",
        title: "At, in y on con el lugar",
        rule: "**At** para un punto concreto, **in** para espacios cerrados, ciudades y países, **on** para superficies.",
        pattern: "at the bus stop · in the kitchen · on the table",
        examples: [
          { en: "I'm at the bus stop.", es: "Estoy en la parada del autobús." },
          { en: "She lives in Madrid, in Spain.", es: "Vive en Madrid, en España." },
          { en: "The keys are on the table.", es: "Las llaves están sobre la mesa." },
        ],
        practice: "place",
      },
      {
        id: "movement",
        title: "Movimiento: to, from, into, through…",
        rule: "**To** marca el destino, **from** el origen, **into / out of** entrar y salir, **through** atravesar un espacio y **across** cruzar de un lado a otro. Con home no se usa to.",
        examples: [
          { en: "She walked across the bridge.", es: "Cruzó el puente a pie." },
          { en: "We drove through the tunnel.", es: "Pasamos por el túnel en coche." },
          { en: "I'm going home.", es: "Me voy a casa." },
        ],
        mistake: { wrong: "I go to home.", right: "I go home.", why: "Home funciona como adverbio de lugar y no lleva to." },
        practice: "place",
      },
      {
        id: "connectors",
        title: "Conectores: and, but, because, so, although",
        rule: "**And** suma, **but** contrasta, **because** da la razón, **so** da la consecuencia y **although** significa «aunque». Con although no se añade but.",
        pattern: "Although + frase, frase",
        examples: [
          { en: "I was tired, so I went to bed.", es: "Estaba cansado, así que me acosté." },
          { en: "We stayed in because it was raining.", es: "Nos quedamos porque llovía." },
          { en: "Although it was cold, we went out.", es: "Aunque hacía frío, salimos." },
        ],
        mistake: { wrong: "Although it was cold, but we went out.", right: "Although it was cold, we went out.", why: "Although ya contrasta; but sobra." },
        practice: "connectors",
      },
    ],
  },
  {
    moduleId: "vocab",
    intro: "Vocabulario útil por temas, aprendido dentro de frases y con las combinaciones de palabras que suenan naturales.",
    blocks: [
      {
        id: "work",
        title: "Trabajo y oficina",
        rule: "Aprende cada palabra con su pareja habitual (collocation): **have a meeting**, **meet a deadline**, **make a decision**, **do research**, **take a break**.",
        examples: [
          { en: "I have a meeting with my boss at ten.", es: "Tengo una reunión con mi jefe a las diez." },
          { en: "We need to meet the deadline.", es: "Tenemos que cumplir el plazo." },
          { en: "My colleagues are very friendly.", es: "Mis compañeros de trabajo son muy simpáticos." },
        ],
        mistake: { wrong: "make a meeting", right: "have a meeting", why: "Con meeting se usa have; make va con decision, mistake, plan." },
        practice: "work",
      },
      {
        id: "tech",
        title: "Tecnología",
        rule: "Verbos clave: **download** (descargar), **upload** (subir), **log in / log out** (entrar / salir de una cuenta), **update** (actualizar), **back up** (hacer copia de seguridad).",
        examples: [
          { en: "I forgot my password, so I can't log in.", es: "Olvidé la contraseña y no puedo entrar." },
          { en: "Download the app and update it.", es: "Descarga la app y actualízala." },
          { en: "Don't forget to back up your files.", es: "No olvides hacer copia de tus archivos." },
        ],
        practice: "tech",
      },
      {
        id: "travel",
        title: "Viajes",
        rule: "Palabras de viaje: **book a flight** (reservar), **check in** (facturar), **delay** (retraso), **passport**, **ticket**. Ojo: **luggage** y **information** son incontables.",
        examples: [
          { en: "Our flight was delayed by two hours.", es: "Nuestro vuelo se retrasó dos horas." },
          { en: "You must check in online.", es: "Tienes que facturar por internet." },
          { en: "I have a lot of luggage.", es: "Llevo mucho equipaje." },
        ],
        mistake: { wrong: "two luggages", right: "two pieces of luggage", why: "Luggage es incontable: no tiene plural." },
        practice: "travel",
      },
    ],
  },
  {
    moduleId: "listening",
    intro: "Estrategias para entender inglés hablado: qué escuchar, en qué fijarte y qué trampas evitar.",
    blocks: [
      {
        id: "numbers",
        title: "Números, horas y fechas",
        rule: "Distingue **thirteen** (acento en -teen) de **thirty** (acento en la primera sílaba). Las horas: **half past seven** (7:30), **quarter to eight** (7:45). Las fechas se dicen con ordinales: March the twelfth.",
        pattern: "13 = thirTEEN · 30 = THIRty",
        examples: [
          { en: "It's half past seven.", es: "Son las siete y media." },
          { en: "The meeting is on March the twelfth.", es: "La reunión es el doce de marzo." },
          { en: "The ticket costs fifteen pounds.", es: "La entrada cuesta quince libras." },
        ],
        practice: "numbers-times",
      },
      {
        id: "dialogues",
        title: "Conversaciones cotidianas",
        rule: "Escucha primero la **idea general** (quién habla y de qué) y después los detalles. No necesitas entender todas las palabras: busca las **palabras clave** y fíjate en la entonación. Aprende frases para pedir ayuda.",
        examples: [
          { en: "Sorry, could you repeat that, please?", es: "Perdona, ¿puedes repetir, por favor?" },
          { en: "Could you speak more slowly?", es: "¿Puede hablar más despacio?" },
          { en: "What does that mean?", es: "¿Qué significa eso?" },
        ],
        practice: "dialogues",
      },
      {
        id: "announcements",
        title: "Avisos y mensajes",
        rule: "Busca los datos clave: **quién, qué, cuándo y dónde**. Cuidado con las correcciones («not at five, at six»): la información válida suele ser la última.",
        examples: [
          { en: "The train to Leeds leaves from platform four.", es: "El tren a Leeds sale de la vía cuatro." },
          { en: "The meeting is at three, not two.", es: "La reunión es a las tres, no a las dos." },
          { en: "Please call me back as soon as you can.", es: "Llámame en cuanto puedas." },
        ],
        practice: "announcements",
      },
    ],
  },
  {
    moduleId: "reading",
    intro: "Cómo leer un texto en inglés sin quedarte atascado en cada palabra y responder con seguridad.",
    blocks: [
      {
        id: "gist",
        title: "Primero la idea general",
        rule: "Antes de leer despacio, echa un vistazo al **título** y a la **primera frase de cada párrafo**. Así sabes de qué trata el texto y lees con un objetivo.",
        examples: [
          { en: "What is the main idea of the text?", es: "¿Cuál es la idea principal del texto?" },
          { en: "The text is mainly about…", es: "El texto trata principalmente de…" },
          { en: "The writer's purpose is to inform.", es: "El objetivo del autor es informar." },
        ],
        practice: "cafe",
      },
      {
        id: "context",
        title: "Palabras desconocidas",
        rule: "No pares en cada palabra nueva: deduce el significado por el **contexto**, por la **clase de palabra** (verbo, nombre, adjetivo) y por sus partes (un-happy = no feliz).",
        examples: [
          { en: "unhappy = not happy", es: "infeliz = no feliz" },
          { en: "a worker = a person who works", es: "un trabajador = alguien que trabaja" },
          { en: "She is very tall for her age.", es: "Es muy alta para su edad." },
        ],
        practice: "remote-work",
      },
      {
        id: "true-false",
        title: "Verdadero, falso o no dice",
        rule: "Comprueba cada afirmación **contra el texto**. Desconfía de las palabras absolutas (always, never, all, only). Si el texto no lo menciona, la respuesta es «no dice», aunque te parezca lógico.",
        examples: [
          { en: "The café opens every day. (The text says: Tuesday to Sunday.)", es: "Abre todos los días. (El texto dice de martes a domingo: falso.)" },
          { en: "Most people prefer working from home.", es: "La mayoría prefiere trabajar desde casa." },
          { en: "According to the text…", es: "Según el texto…" },
        ],
        practice: "bicycle",
      },
    ],
  },
  {
    moduleId: "writing",
    intro: "Escribir en inglés con estructura: frases claras, correos adecuados al tono y párrafos con ideas ordenadas.",
    blocks: [
      {
        id: "sentences",
        title: "Frases claras con conectores",
        rule: "Empieza con mayúscula, termina con punto y escribe **I** siempre en mayúscula. Une ideas con **and** (suma), **but** (contrasta), **because** (razón) y **so** (consecuencia).",
        pattern: "idea, but idea · idea because idea · idea, so idea",
        examples: [
          { en: "I like tea, but I don't like coffee.", es: "Me gusta el té, pero no el café." },
          { en: "She was tired, so she went to bed early.", es: "Estaba cansada, así que se acostó pronto." },
          { en: "We stayed at home because it was raining.", es: "Nos quedamos en casa porque llovía." },
        ],
        mistake: { wrong: "i think english is fun", right: "I think English is fun.", why: "I, English y el punto final son obligatorios." },
        practice: "good-sentences",
      },
      {
        id: "emails",
        title: "Correos formales e informales",
        rule: "Todo correo tiene **saludo, mensaje y despedida**. En formal: Dear Mr / Ms…, I am writing to…, Could you…?, Kind regards. En informal: Hi Anna, frases cortas, See you soon.",
        pattern: "Dear… / Hi… → mensaje → Kind regards / See you",
        examples: [
          { en: "Dear Ms Taylor, I am writing to ask about your courses.", es: "Estimada Sra. Taylor, le escribo para preguntar por sus cursos." },
          { en: "Could you send me more information, please?", es: "¿Podría enviarme más información, por favor?" },
          { en: "Hi Tom, do you want to come to my party? See you soon!", es: "Hola Tom, ¿vienes a mi fiesta? ¡Hasta pronto!" },
        ],
        practice: "emails",
      },
      {
        id: "paragraphs",
        title: "Párrafos: describir y opinar",
        rule: "Un párrafo tiene una **idea principal**, **razones o ejemplos** y un **cierre**. Ordena con **First, Then, Finally**; opina con **In my opinion** y **because**; contrasta con **however**.",
        pattern: "In my opinion, … because … However, … ",
        examples: [
          { en: "First, I wake up. Then I have breakfast. Finally, I go to work.", es: "Primero me despierto. Luego desayuno. Por último, voy a trabajar." },
          { en: "In my opinion, studying with friends is fun because we help each other.", es: "En mi opinión, estudiar con amigos es divertido porque nos ayudamos." },
          { en: "Studying alone is quiet. However, it can be boring.", es: "Estudiar solo es tranquilo. Sin embargo, puede ser aburrido." },
        ],
        practice: "paragraphs",
      },
    ],
  },
];
