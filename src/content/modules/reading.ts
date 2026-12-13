import type { Module } from "../types";

const TF = ["True", "False", "The text doesn't say"];

export const reading: Module = {
  id: "reading",
  title: "Reading",
  tagline: "Lee textos cortos y comprueba que los entiendes.",
  level: "A2-B1",
  lessons: [
    {
      id: "cafe",
      title: "A new café in town",
      summary: "Un texto sencillo sobre una cafetería (A2).",
      minutes: 5,
      theory: {
        paragraphs: [
          "Lee el texto con calma, una vez, y después responde. No hace falta entender todas las palabras: busca la información que te piden. Puedes volver a leerlo mientras contestas.",
        ],
        examples: [],
        tip: "En las preguntas «True / False / The text doesn't say», marca la tercera opción solo si el texto no menciona nada sobre ese dato.",
        passage: {
          title: "The Green Cup",
          paragraphs: [
            "Sam opened a small café in the centre of town last month. It is called The Green Cup. The café opens at 7:30 in the morning and closes at 6 p.m. every day except Monday.",
            "Sam makes all the cakes himself, and his chocolate cake is very popular. The café also sells coffee from a farm in Colombia. On Saturdays, a local musician plays the guitar from 11 a.m. to 1 p.m.",
            "Sam says the most important thing is that everyone feels welcome.",
          ],
        },
      },
      exercises: [
        {
          id: "reading-cafe-1",
          type: "choice",
          prompt: "When did Sam open the café?",
          options: ["Last month", "Last year", "Last week", "Yesterday"],
          answer: 0,
          explain: "El primer párrafo dice: «Sam opened a small café in the centre of town last month».",
        },
        {
          id: "reading-cafe-2",
          type: "choice",
          prompt: "The café is open on Mondays.",
          options: TF,
          answer: 1,
          explain: "Cierra «every day except Monday», es decir, los lunes está cerrado: es falso.",
        },
        {
          id: "reading-cafe-3",
          type: "choice",
          prompt: "What is very popular at The Green Cup?",
          options: ["Sam's chocolate cake", "The guitar music", "The coffee machine", "The Colombian farm"],
          answer: 0,
          explain: "El texto dice: «his chocolate cake is very popular».",
        },
        {
          id: "reading-cafe-4",
          type: "choice",
          prompt: "What happens on Saturdays?",
          options: ["A musician plays the guitar", "The café closes early", "Sam makes new cakes", "There is a coffee class"],
          answer: 0,
          explain: "«On Saturdays, a local musician plays the guitar from 11 a.m. to 1 p.m.»",
        },
        {
          id: "reading-cafe-5",
          type: "choice",
          prompt: "What does Sam think is most important?",
          options: ["That everyone feels welcome", "That the cakes are cheap", "That the café is big", "That the coffee is strong"],
          answer: 0,
          explain: "La última frase: «the most important thing is that everyone feels welcome».",
        },
      ],
    },
    {
      id: "remote-work",
      title: "Working from home",
      summary: "Ventajas y problemas del teletrabajo (B1).",
      minutes: 6,
      theory: {
        paragraphs: [
          "Este texto es un poco más largo. Fíjate en las palabras que enlazan ideas: **however** (sin embargo) y **as a result** (como resultado). Te indican si la idea siguiente contrasta o es consecuencia de la anterior.",
        ],
        examples: [],
        tip: "Si no conoces una palabra, léela dentro de la frase: muchas veces el contexto te da el significado.",
        passage: {
          title: "Working from home",
          paragraphs: [
            "Since 2020, many companies have let their employees work from home at least a few days a week. Supporters say remote work saves time because there is no daily commute, and it can make people more productive because there are fewer interruptions.",
            "However, some workers feel lonely at home and find it difficult to separate work from free time. As a result, many companies now prefer a hybrid model: employees work from home on some days and come to the office on others, so they can meet their colleagues in person.",
          ],
        },
      },
      exercises: [
        {
          id: "reading-remote-1",
          type: "choice",
          prompt: "According to the text, one advantage of remote work is that…",
          options: [
            "people don't spend time travelling to work",
            "people work fewer hours",
            "people earn more money",
            "people meet their colleagues every day",
          ],
          answer: 0,
          explain: "El texto dice que ahorra tiempo porque «there is no daily commute».",
        },
        {
          id: "reading-remote-2",
          type: "choice",
          prompt: "Which problem do some people have when they work at home?",
          options: [
            "They sometimes feel lonely",
            "They can't use a computer",
            "They have too many meetings",
            "They don't have a manager",
          ],
          answer: 0,
          explain: "«Some workers feel lonely at home and find it difficult to separate work from free time».",
        },
        {
          id: "reading-remote-3",
          type: "choice",
          prompt: "What is a hybrid model?",
          options: [
            "Working from home on some days and in the office on others",
            "Working only from home",
            "Working only in the office",
            "Working at night",
          ],
          answer: 0,
          explain: "El propio texto lo explica: «employees work from home on some days and come to the office on others».",
        },
        {
          id: "reading-remote-4",
          type: "choice",
          prompt: "The text says that remote work always makes people more productive.",
          options: TF,
          answer: 1,
          explain: "El texto dice que «can make people more productive», no que lo haga siempre: es falso.",
        },
        {
          id: "reading-remote-5",
          type: "choice",
          prompt: "The word “commute” most likely means…",
          options: [
            "the journey between home and work",
            "a type of meeting",
            "a computer program",
            "a holiday",
          ],
          answer: 0,
          explain: "«No daily commute» = no hay un trayecto diario entre casa y trabajo. El contexto (ahorra tiempo) lo indica.",
        },
      ],
    },
    {
      id: "bicycle",
      title: "A short history of the bicycle",
      summary: "De las primeras bicicletas a las ciudades de hoy (B1).",
      minutes: 6,
      theory: {
        paragraphs: [
          "Este texto cuenta una historia en orden cronológico. Fíjate en las fechas y en las palabras de secuencia (**in the 1860s**, **soon after**, **today**) para seguir lo que pasó primero y lo que pasó después.",
        ],
        examples: [],
        tip: "Antes de contestar, localiza en el texto la frase donde está la respuesta y compárala con las opciones.",
        passage: {
          title: "The bicycle",
          paragraphs: [
            "The first bicycles, built in the early 1800s, had no pedals. Riders pushed the ground with their feet. In the 1860s, inventors added pedals to the front wheel, but these bikes were heavy and uncomfortable.",
            "The “safety bicycle”, which appeared in the 1880s, had two wheels of the same size and a chain, and it was much easier to ride. Soon after, rubber tyres filled with air made rides smoother.",
            "Today, bicycles are used all over the world for transport, sport and fun, and many cities are building more cycle lanes to reduce traffic and pollution.",
          ],
        },
      },
      exercises: [
        {
          id: "reading-bicycle-1",
          type: "choice",
          prompt: "What was different about the first bicycles?",
          options: ["They had no pedals", "They had three wheels", "They were made of rubber", "They had a chain"],
          answer: 0,
          explain: "«The first bicycles, built in the early 1800s, had no pedals».",
        },
        {
          id: "reading-bicycle-2",
          type: "choice",
          prompt: "Why was the safety bicycle easier to ride?",
          options: [
            "It had two wheels of the same size and a chain",
            "It had a big front wheel",
            "It was much lighter than a car",
            "It had no pedals",
          ],
          answer: 0,
          explain: "«It had two wheels of the same size and a chain, and it was much easier to ride».",
        },
        {
          id: "reading-bicycle-3",
          type: "choice",
          prompt: "What made rides smoother?",
          options: ["Rubber tyres filled with air", "Pedals on the front wheel", "Wider roads", "Metal wheels"],
          answer: 0,
          explain: "«Rubber tyres filled with air made rides smoother».",
        },
        {
          id: "reading-bicycle-4",
          type: "choice",
          prompt: "The first bicycles with pedals were comfortable.",
          options: TF,
          answer: 1,
          explain: "Eran «heavy and uncomfortable», así que la afirmación es falsa.",
        },
        {
          id: "reading-bicycle-5",
          type: "choice",
          prompt: "Why are many cities building more cycle lanes?",
          options: [
            "To reduce traffic and pollution",
            "To make bicycles heavier",
            "To sell more cars",
            "To stop people from walking",
          ],
          answer: 0,
          explain: "El último párrafo dice que lo hacen «to reduce traffic and pollution».",
        },
      ],
    },
  ],
};
