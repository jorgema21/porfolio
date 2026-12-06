import type { RichText } from "#lib/i18n/rich-text.types.js";

type AboutDict = {
  title: string;
  intro: RichText;
  focus: RichText;

  timelineTitle: string;
  timelineDesc: string;

  miniTimelineTitle: string;
  miniTimeline: RichText;
  study: string;
  infographics: string;
  lifestyle: string;
  parenting: string;
  travel: string;
  skillsTitle: string;
  languagesTitle: string;
  availability: string;
  cta: string;

  aria: {
    languagesSelector: string;
  };
};

export const about: Record<"es" | "en", AboutDict> = {
  es: {
    title: "Sobre mí",

    intro: [
      {
        text: "Soy periodista e infografista independiente, especializado en ",
      },
      {
        text: "visualización de datos, periodismo visual y reportajes sobre estilo de vida, maternidad y viajes.",
        bold: true,
      },
    ],

    focus: [
      {
        text: "Desde abril de 2024 trabajo por cuenta propia, colaborando con medios de comunicación y marcas tanto en proyectos individuales como en equipo. ",
      },
      {
        text: "Me interesa analizar fenómenos sociales y explicar temas de actualidad a través de los datos. ",
      },
      {
        text: "En mis reportajes sobre estilo de vida y maternidad exploro la influencia de la psicología en la vida cotidiana, las relaciones personales y las dinámicas familiares. ",
      },
      {
        text: "También escribo sobre viajes, con especial interés por la historia, la cultura y la identidad de los lugares.",
      },
    ],

    timelineTitle: "Mi trayectoria",
    timelineDesc:
      "Un recorrido por las principales etapas de mi trayectoria profesional, desde mis años de formación hasta mi trabajo como periodista independiente.",

    miniTimelineTitle: "Resumen rápido",
    miniTimeline: [
      "Periodismo en Valladolid (sep. 2017-jul. 2021)",
      "Erasmus en Bérgamo (sep. 2019-jul. 2020)",
      "Máster de El País (oct. 2021-sep. 2023)",
      "Beca en Narrativas Visuales (sep. 2022-sep. 2023)",
      "El País Deportes (feb. a abr. 2024)",
      "Autónomo (desde abr. 2024): Colaboraciones con Artículo 14; El País Estilo de Vida, Mamas&Papas, Gente y El Viajero; Storydata; Colpisa y Dataista",
    ],
    study: "Estudio",
    infographics: "Infografía",
    lifestyle: "Estilo de vida",
    parenting: "Maternidad",
    travel: "Viajes",
    skillsTitle: "Herramientas que uso",
    languagesTitle: "Idiomas que hablo",
    availability: "Abierto a colaboraciones",
    cta: "Disponible para proyectos de infografía y datos, así como para colaboraciones de estilo de vida, maternidad y viajes",
    aria: {
      languagesSelector: "Seleccionar idioma",
    },
  },

  en: {
    title: "About Me",

    intro: [
      {
        text: "I'm a freelance journalist and information designer specializing in ",
      },
      {
        text: "data visualization, visual journalism, and feature writing on lifestyle, parenting and travel.",
        bold: true,
      },
    ],

    focus: [
      {
        text: "I've been working freelance since April 2024, collaborating with media outlets and brands on both individual and team projects. ",
      },
      {
        text: "I'm interested in analyzing social phenomena and explaining current affairs through data. ",
      },
      {
        text: "In my lifestyle and parenting features, I explore how psychology shapes everyday life, personal relationships and family dynamics. ",
      },
      {
        text: "I also write about travel, with a particular interest in the history, culture and identity of places.",
      },
    ],

    timelineTitle: "My Career Journey",
    timelineDesc:
      "A look at the main stages of my career, from my years of education and training to my work as a freelance journalist.",

    miniTimelineTitle: "Quick Overview",
    miniTimeline: [
      "Journalism degree at the University of Valladolid (Sep 2017–Jul 2021)",
      "Erasmus exchange in Bergamo (Sep 2019–Jul 2020)",
      "Master's degree at El País (Oct 2021–Sep 2023)",
      "Visual Storytelling internship (Sep 2022–Sep 2023)",
      "El País Sports (Feb–Apr 2024)",
      "Freelance journalist and information designer (since Apr 2024): Collaborations with Artículo 14; El País Lifestyle, Mamas&Papas, Gente and El Viajero; Storydata; Colpisa; and Dataista",
    ],
    study: "Education",
    infographics: "Infographics",
    lifestyle: "Lifestyle",
    parenting: "Parenting",
    travel: "Travel",
    skillsTitle: "Tools I Use",
    languagesTitle: "Languages I Speak",
    availability: "Open to collaborations",
    cta: "Available for data visualization and information graphics projects, as well as lifestyle, parenting and travel journalism collaborations",
    aria: {
      languagesSelector: "Select language",
    },
  },
};
