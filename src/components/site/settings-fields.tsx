import { useState } from "react";
import { ArrowUp, ArrowDown, Plus, Trash2, Upload, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
export type EditableValue =
  string | boolean | number | null | EditableValue[] | { [key: string]: EditableValue };
const labels: Record<string, string> = {
  brand: "Marca e logotipo",
  name: "Nome",
  subtitle: "Nome completo da instituição",
  logo: "Logotipo",
  navigation: "Menu",
  home: "Início",
  courses: "Cursos",
  about: "Sobre",
  contact: "Contato",
  signup: "Inscrição",
  login: "Acesso",
  student: "Painel do aluno",
  hero: "Abertura da página",
  title: "Título",
  description: "Descrição",
  image: "Imagem",
  imageAlt: "Descrição da imagem",
  primary: "Botão principal",
  secondary: "Botão secundário",
  text: "Texto do botão",
  href: "Destino do botão",
  categories: "Categorias de formação",
  visible: "Exibir seção",
  cards: "Cartões das categorias",
  category: "Categoria",
  button: "Texto do link",
  icon: "Ícone",
  values: "Pilares / valores",
  items: "Itens",
  sections: "Seções de cursos e instituição",
  eyebrow: "Chamada acima do título",
  imageSide: "Posição da imagem",
  details: "Informações do curso",
  cta: "Chamada final",
  footer: "Rodapé",
  tagline: "Frase de apresentação",
  navigationTitle: "Título da navegação",
  contactTitle: "Título do atendimento",
  socialTitle: "Título das redes sociais",
  copyright: "Direitos autorais",
  privacyText: "Texto de privacidade",
  privacyUrl: "Link da política de privacidade",
  termsText: "Texto dos termos",
  termsUrl: "Link dos termos de uso",
  youtube: "YouTube",
  facebook: "Facebook",
  instagram: "Instagram",
  email: "E-mail",
  phone: "Telefone",
  address: "Endereço",
  intro: "Introdução",
  mission_title: "Título da missão",
  mission_text: "Missão",
  vision_title: "Título da visão",
  vision_text: "Visão",
  values_title: "Título dos valores",
};
export function SettingsFields({
  value,
  onChange,
  name,
  path = "content",
}: {
  value: EditableValue;
  onChange: (value: EditableValue) => void;
  name: string;
  path?: string;
}) {
  const [uploading, setUploading] = useState(false);
  const title = labels[name] ?? name;
  if (Array.isArray(value)) {
    function move(index: number, direction: number) {
      const copy = [...(value as EditableValue[])];
      const target = index + direction;
      const item = copy[index];
      const other = copy[target];
      if (item === undefined || other === undefined) return;
      copy[index] = other;
      copy[target] = item;
      onChange(copy);
    }
    return (
      <div className="space-y-3">
        <h3 className="font-semibold">{title}</h3>
        {value.map((item, index) => (
          <div
            key={
              typeof item === "object" &&
              item !== null &&
              !Array.isArray(item) &&
              typeof item["id"] === "string"
                ? item["id"]
                : index
            }
            className="border-l-2 border-border pl-4 space-y-3"
          >
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">
                {title} {index + 1}
              </span>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  title="Mover para cima"
                  aria-label={`Mover ${title} ${index + 1} para cima`}
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                >
                  <ArrowUp />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  title="Mover para baixo"
                  aria-label={`Mover ${title} ${index + 1} para baixo`}
                  disabled={index === value.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <ArrowDown />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  title="Remover item"
                  aria-label={`Remover ${title} ${index + 1}`}
                  onClick={() => onChange(value.filter((_, i) => i !== index))}
                >
                  <Trash2 />
                </Button>
              </div>
            </div>
            <SettingsFields
              value={item}
              name={typeof item === "string" ? `Item ${index + 1}` : ""}
              path={`${path}.${index}`}
              onChange={(updated) =>
                onChange(value.map((entry, i) => (i === index ? updated : entry)))
              }
            />
          </div>
        ))}
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            const item = value[0];
            const next =
              item === undefined || typeof item === "string" ? "" : structuredClone(item);
            if (next && typeof next === "object" && !Array.isArray(next) && "id" in next)
              next["id"] = crypto.randomUUID();
            onChange([...value, next]);
          }}
        >
          <Plus />
          Adicionar {title.toLowerCase()}
        </Button>
      </div>
    );
  }
  if (value !== null && typeof value === "object")
    return (
      <div className="space-y-4">
        {Object.entries(value)
          .filter(([key]) => key !== "id")
          .map(([key, item]) =>
            typeof item === "object" && item !== null ? (
              <details
                key={key}
                className="border-b border-border pb-4"
                open={path.split(".").length < 2}
              >
                <summary className="cursor-pointer py-2 font-semibold">
                  {labels[key] ?? key}
                </summary>
                <div className="mt-3">
                  <SettingsFields
                    value={item}
                    name={key}
                    path={`${path}.${key}`}
                    onChange={(updated) => onChange({ ...value, [key]: updated })}
                  />
                </div>
              </details>
            ) : (
              <SettingsFields
                key={key}
                value={item}
                name={key}
                path={`${path}.${key}`}
                onChange={(updated) => onChange({ ...value, [key]: updated })}
              />
            ),
          )}
      </div>
    );
  if (typeof value === "boolean")
    return (
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={value}
          onChange={(event) => onChange(event.target.checked)}
        />
        {title}
      </label>
    );
  const id = path.replace(/[^a-zA-Z0-9]/g, "-");
  const isImage = name === "image" || name === "logo";
  async function upload(file: File | undefined) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      toast.error("Use uma imagem JPG, PNG ou WebP.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("A imagem deve ter até 10 MB.");
      return;
    }
    setUploading(true);
    try {
      const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
      const filename = `site/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("cursos").upload(filename, file);
      if (error) throw error;
      onChange(supabase.storage.from("cursos").getPublicUrl(filename).data.publicUrl);
      toast.success("Imagem enviada. Salve a página para publicar a alteração no conteúdo.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível enviar a imagem.");
    } finally {
      setUploading(false);
    }
  }
  const stringValue = String(value ?? "");
  const options =
    name === "imageSide"
      ? [
          ["left", "Esquerda"],
          ["right", "Direita"],
        ]
      : name === "icon"
        ? [
            ["book", "Bíblia / livro"],
            ["users", "Pessoas"],
            ["graduation", "Formação"],
            ["sprout", "Maturidade"],
          ]
        : name === "category"
          ? [
              ["formacao-teologica", "Formação Teológica"],
              ["formacao-ministerial", "Formação Ministerial"],
              ["cursos-extensao", "Cursos de Extensão"],
            ]
          : null;
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="text-sm font-medium">
        {title}
      </label>
      {options ? (
        <select
          id={id}
          value={stringValue}
          onChange={(event) => onChange(event.target.value)}
          className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
        >
          {options.map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      ) : (name.includes("description") ||
          name.includes("text") ||
          name === "intro" ||
          name === "title" ||
          stringValue.includes("\n")) &&
        name !== "text" ? (
        <Textarea
          id={id}
          value={stringValue}
          rows={3}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <Input id={id} value={stringValue} onChange={(event) => onChange(event.target.value)} />
      )}
      {isImage && (
        <div className="flex flex-wrap items-center gap-3">
          {stringValue && (
            <img
              src={stringValue}
              alt="Imagem atual"
              className="w-28 h-20 object-cover rounded-md border border-border"
            />
          )}
          <Button variant="outline" size="sm" asChild disabled={uploading}>
            <label htmlFor={`${id}-upload`} className="cursor-pointer">
              {uploading ? <Loader2 className="animate-spin" /> : <Upload />}Enviar imagem
            </label>
          </Button>
          <input
            id={`${id}-upload`}
            className="sr-only"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={uploading}
            onChange={(event) => {
              void upload(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </div>
      )}
    </div>
  );
}
