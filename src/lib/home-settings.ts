import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import classroom from "@/assets/sete-classroom.asset.json";
import bible from "@/assets/sete-bible.asset.json";
import ministry from "@/assets/sete-ministry.asset.json";
import community from "@/assets/sete-community.asset.json";
import facade from "@/assets/sete-facade.asset.json";

export interface HomeButton {
  text: string;
  href: string;
}
export interface HomeCard {
  title: string;
  description: string;
  image: string;
  category: string;
  button: string;
  icon: string;
}
export interface HomeValue {
  title: string;
  description: string;
  icon: string;
}
export interface HomeSection {
  id: string;
  visible: boolean;
  eyebrow: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  imageSide: "left" | "right";
  button: HomeButton;
  items: string[];
  details: string[];
}
export interface HomeSettings {
  brand: { name: string; subtitle: string; logo: string };
  navigation: {
    home: string;
    courses: string;
    about: string;
    contact: string;
    signup: string;
    login: string;
    student: string;
  };
  hero: {
    title: string;
    description: string;
    image: string;
    imageAlt: string;
    primary: HomeButton;
    secondary: HomeButton;
  };
  categories: { visible: boolean; title: string; description: string; cards: HomeCard[] };
  values: { visible: boolean; title: string; description: string; items: HomeValue[] };
  sections: HomeSection[];
  cta: {
    visible: boolean;
    title: string;
    description: string;
    primary: HomeButton;
    secondary: HomeButton;
  };
  footer: {
    tagline: string;
    navigationTitle: string;
    contactTitle: string;
    socialTitle: string;
    copyright: string;
    privacyText: string;
    privacyUrl: string;
    termsText: string;
    termsUrl: string;
    youtube: string;
    facebook: string;
    instagram: string;
  };
}
export const homeDefaults: HomeSettings = {
  brand: { name: "SETE", subtitle: "Seminário Teológico Esperança", logo: "" },
  navigation: {
    home: "Início",
    courses: "Cursos",
    about: "Sobre",
    contact: "Contato",
    signup: "Inscreva-se",
    login: "PORTAL DO ALUNO",
    student: "Painel do Aluno",
  },
  hero: {
    title: "Ensino que\ntransforma.\nMinistérios que\nedificam.",
    description: "Formação bíblica e ministerial\npara servir melhor à Igreja de Cristo.",
    image: classroom.url,
    imageAlt: "Alunos estudando a Bíblia em sala de aula",
    primary: { text: "Conheça os cursos", href: "/cursos" },
    secondary: { text: "Fale conosco", href: "/contato" },
  },
  categories: {
    visible: true,
    title: "Encontre sua próxima etapa de formação",
    description:
      "Conheça as formações do SETE e descubra qual delas corresponde aos seus objetivos.",
    cards: [
      {
        title: "Formação Teológica",
        description:
          "Aprofunde seu conhecimento das Escrituras e compreenda os fundamentos da fé cristã.",
        image: bible.url,
        category: "formacao-teologica",
        button: "Conheça o curso",
        icon: "book",
      },
      {
        title: "Formação Ministerial",
        description: "Desenvolva competências para servir à Igreja com responsabilidade.",
        image: ministry.url,
        category: "formacao-ministerial",
        button: "Conheça a formação",
        icon: "users",
      },
      {
        title: "Cursos de Extensão",
        description: "Aprofunde temas específicos e desenvolva habilidades para o ministério.",
        image: community.url,
        category: "cursos-extensao",
        button: "Explore os cursos",
        icon: "graduation",
      },
    ],
  },
  values: {
    visible: true,
    title: "Conhecimento bíblico\nque se transforma em serviço",
    description:
      "No Seminário Teológico Esperança, buscamos relacionar estudo bíblico, maturidade cristã e serviço à Igreja.",
    items: [
      {
        title: "Conhecimento bíblico",
        description: "Fundamentos sólidos\nnas Escrituras.",
        icon: "book",
      },
      { title: "Maturidade cristã", description: "Fé, caráter e vida\ncoerente.", icon: "sprout" },
      { title: "Serviço à Igreja", description: "Preparação para\nedificar vidas.", icon: "users" },
    ],
  },
  sections: [
    {
      id: "teologia",
      visible: true,
      eyebrow: "Aprofunde seu conhecimento das Escrituras",
      title: "Curso Básico de Teologia",
      description:
        "Uma formação introdutória para conhecer melhor a Bíblia, os fundamentos da fé cristã e desenvolver uma base teológica consistente.",
      image: bible.url,
      imageAlt: "Bíblia aberta e livros de estudo",
      imageSide: "left",
      button: { text: "Conheça o curso", href: "/cursos/curso-b-sico-de-teologia" },
      items: [],
      details: [
        "Duração: 1 ano\n(12 módulos)",
        "Modalidade:\nPresencial ou Online",
        "Público: todos os cristãos\ninteressados",
      ],
    },
    {
      id: "ministerial",
      visible: true,
      eyebrow: "Preparar pessoas para servir",
      title: "Formação Ministerial",
      description:
        "Desenvolva conhecimento, caráter e habilidades para assumir responsabilidades no serviço da Igreja.",
      image: ministry.url,
      imageAlt: "Professor ensinando em formação ministerial",
      imageSide: "right",
      button: { text: "Conheça os percursos", href: "/cursos?categoria=formacao-ministerial" },
      items: [
        "Diácono e Diaconisa",
        "Presbíteros",
        "Evangelistas e Missionárias",
        "Pastores e Pastoras",
      ],
      details: [],
    },
    {
      id: "extensao",
      visible: true,
      eyebrow: "Continue aprendendo",
      title: "Cursos de Extensão",
      description: "Formações específicas para os desafios do ministério e da vida cristã.",
      image: community.url,
      imageAlt: "Grupo compartilhando um estudo bíblico",
      imageSide: "left",
      button: { text: "Ver cursos", href: "/cursos?categoria=cursos-extensao" },
      items: ["Escola de Líderes de Célula", "Ativação Profética"],
      details: [],
    },
    {
      id: "instituicao",
      visible: true,
      eyebrow: "",
      title: "Uma formação comprometida\ncom a Palavra e com a Igreja",
      description:
        "O SETE existe para contribuir com a formação de cristãos, líderes e ministros, fortalecendo a Igreja e cumprindo a missão de Deus.",
      image: facade.url,
      imageAlt: "Fachada da Igreja Esperança, instituição vinculada ao SETE",
      imageSide: "right",
      button: { text: "Conheça o SETE", href: "/sobre" },
      items: [],
      details: [],
    },
  ],
  cta: {
    visible: true,
    title: "Dê o próximo passo na sua formação.",
    description:
      "Aprofunde seu conhecimento bíblico, desenvolva sua formação ministerial\ne prepare-se para servir à Igreja com responsabilidade.",
    primary: { text: "Conheça os cursos", href: "/cursos" },
    secondary: { text: "Fale conosco", href: "/contato" },
  },
  footer: {
    tagline: "Ensino que transforma. Ministérios que edificam.",
    navigationTitle: "Navegação",
    contactTitle: "Atendimento",
    socialTitle: "Siga-nos",
    copyright: "SETE Seminário Teológico Esperança. Todos os direitos reservados.",
    privacyText: "Política de Privacidade",
    privacyUrl: "",
    termsText: "Termos de Uso",
    termsUrl: "",
    youtube: "",
    facebook: "",
    instagram: "https://www.instagram.com/seminario_teologico_esperanca",
  },
};
export type SettingRow = { chave: string; valor: unknown };
function record(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}
export function mergeHomeSettings(rows: SettingRow[]): HomeSettings {
  const stored = record(rows.find((row) => row.chave === "landing_home")?.valor);
  const result = structuredClone(homeDefaults);
  // Legacy entries remain authoritative until the complete homepage is first saved.
  if (!stored) {
    const hero = record(rows.find((row) => row.chave === "landing_hero")?.valor);
    if (typeof hero?.["title"] === "string")
      result.hero.title = hero["title"].replace(
        /Ensino que transforma,\s*\nMinistérios que edificam/i,
        "Ensino que\ntransforma.\nMinistérios que\nedificam.",
      );
    // Keep existing custom descriptions; the administrator can replace them in the new editor.
    if (typeof hero?.["description"] === "string") result.hero.description = hero["description"];
    const inst = record(rows.find((row) => row.chave === "landing_institucional")?.valor);
    const about = result.sections.find((section) => section.id === "instituicao");
    if (about && typeof inst?.["imagem_url"] === "string" && inst["imagem_url"])
      about.image = inst["imagem_url"];
    const somos = record(rows.find((row) => row.chave === "landing_somos_sete")?.valor);
    if (about && typeof somos?.["titulo"] === "string") about.title = somos["titulo"];
    if (about && typeof somos?.["texto"] === "string") about.description = somos["texto"];
    return result;
  }
  for (const key of Object.keys(result) as (keyof HomeSettings)[]) {
    const value = stored[key];
    if (key === "sections") {
      if (Array.isArray(value)) result.sections = value as HomeSection[];
    } else if (record(value)) Object.assign(result[key], value);
  }
  return result;
}
export const homeSettingsQuery = queryOptions({
  queryKey: ["site-home-settings"],
  staleTime: 0,
  refetchOnWindowFocus: true,
  queryFn: async () => {
    const { data, error } = await supabase
      .from("app_settings")
      .select("chave, valor")
      .in("chave", [
        "landing_home",
        "landing_hero",
        "landing_institucional",
        "landing_somos_sete",
        "site_contato",
      ]);
    if (error) throw error;
    const rows = data ?? [];
    const contact = record(rows.find((row) => row.chave === "site_contato")?.valor);
    return {
      config: mergeHomeSettings(rows),
      contact: {
        email: typeof contact?.["email"] === "string" ? contact["email"] : "",
        phone: typeof contact?.["phone"] === "string" ? contact["phone"] : "",
        address: typeof contact?.["address"] === "string" ? contact["address"] : "",
      },
    };
  },
});
export function safeHref(href: string): string {
  const value = href.trim();
  return /^\/(?!\/)/.test(value) || /^https?:\/\//i.test(value) || /^(mailto:|tel:)/i.test(value)
    ? value
    : "";
}
