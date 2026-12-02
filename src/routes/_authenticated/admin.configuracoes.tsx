import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Settings, Save, Eye, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { HomeContent } from "@/components/site/home-content";
import { SiteHeader, SiteFooter } from "@/components/site/site-chrome";
import { SettingsFields, type EditableValue } from "@/components/site/settings-fields";
import { mergeHomeSettings, homeDefaults, type HomeSettings } from "@/lib/home-settings";
import type { Json } from "@/integrations/supabase/types";

export const Route = createFileRoute("/_authenticated/admin/configuracoes")({
  head: () => ({
    meta: [
      { title: "Configurações do Site — Administração SETE" },
      {
        name: "description",
        content: "Gerencie a página inicial e as informações institucionais do SETE.",
      },
      { property: "og:title", content: "Configurações do Site — SETE" },
      { property: "og:description", content: "Administração dos conteúdos públicos do SETE." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ConfigSite,
});
function ConfigSite() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [home, setHome] = useState<HomeSettings>(homeDefaults);
  const [dirty, setDirty] = useState(false);
  const [preview, setPreview] = useState(false);
  const [sobre, setSobre] = useState<EditableValue>({
    tagline: "Institucional",
    title: "Sobre o SETE",
    intro: "",
    mission_title: "Missão",
    mission_text: "",
    vision_title: "Visão",
    vision_text: "",
    values_title: "Valores",
    values: [],
  });
  const [contato, setContato] = useState<EditableValue>({
    tagline: "Fale conosco",
    title: "Contato",
    description: "",
    email: "",
    phone: "",
    address: "",
  });
  const settings = useQuery({
    queryKey: ["site-settings-all"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("app_settings")
        .select("chave, valor")
        .in("chave", [
          "landing_home",
          "landing_hero",
          "site_sobre",
          "site_contato",
          "landing_institucional",
          "landing_somos_sete",
        ]);
      if (error) throw error;
      return data ?? [];
    },
    refetchOnWindowFocus: false,
  });
  useEffect(() => {
    if (!settings.data || dirty) return;
    setHome(mergeHomeSettings(settings.data));
    const about = settings.data.find((row) => row.chave === "site_sobre");
    const contact = settings.data.find((row) => row.chave === "site_contato");
    if (about) setSobre(about.valor as EditableValue);
    if (contact) setContato(contact.valor as EditableValue);
  }, [settings.data, dirty]);
  const save = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: unknown }) => {
      if (!user) throw new Error("Entre na sua conta para salvar.");
      if (value == null) throw new Error("O conteúdo não pode estar vazio.");
      const { error } = await supabase
        .from("app_settings")
        .upsert(
          { chave: key, valor: value as NonNullable<Json>, updated_by: user.id },
          { onConflict: "chave" },
        );
      if (error) throw error;
    },
    onSuccess: async () => {
      setDirty(false);
      await Promise.all([
        qc.invalidateQueries({ queryKey: ["site-settings-all"] }),
        qc.invalidateQueries({ queryKey: ["site-home-settings"] }),
        qc.invalidateQueries({ queryKey: ["site-sobre-settings"] }),
        qc.invalidateQueries({ queryKey: ["site-contato-settings"] }),
      ]);
      toast.success("Alterações salvas e disponíveis no site!");
    },
    onError: (error: Error) => toast.error(`Erro ao salvar: ${error.message}`),
  });
  if (settings.isLoading)
    return <p className="p-4 text-muted-foreground">Carregando configurações…</p>;
  if (settings.error)
    return (
      <div role="alert">
        <p>Não foi possível carregar as configurações.</p>
        <Button onClick={() => settings.refetch()}>Tentar novamente</Button>
      </div>
    );
  const contactObject =
    contato && typeof contato === "object" && !Array.isArray(contato) ? contato : {};
  const previewContact = {
    phone: String(contactObject["phone"] ?? ""),
    email: String(contactObject["email"] ?? ""),
    address: String(contactObject["address"] ?? ""),
  };
  function saveButton(key: string, value: unknown, label: string) {
    return (
      <Button
        onClick={() => save.mutate({ key, value })}
        disabled={save.isPending}
        className="gap-2"
      >
        {save.isPending ? <Loader2 className="animate-spin" /> : <Save />}
        {save.isPending ? "Salvando…" : label}
      </Button>
    );
  }
  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-3">
          <Settings className="size-7 text-primary" />
          Configurações do Site
        </h1>
      </div>
      <Tabs defaultValue="home">
        <TabsList>
          <TabsTrigger value="home">Página Inicial</TabsTrigger>
          <TabsTrigger value="sobre">Página Sobre</TabsTrigger>
          <TabsTrigger value="contato">Página Contato</TabsTrigger>
        </TabsList>
        <TabsContent value="home" className="space-y-6">
          <div className="sticky top-0 z-20 flex flex-wrap gap-3 items-center justify-between bg-background py-3 border-b border-border">
            <span className="text-sm text-muted-foreground">
              {dirty ? "Alterações não salvas" : "Página inicial"}
            </span>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setPreview(!preview)}>
                <Eye />
                {preview ? "Ocultar prévia" : "Visualizar página"}
              </Button>
              {saveButton("landing_home", home, "Salvar Página Inicial")}
            </div>
          </div>
          {preview && (
            <div className="sete-home pointer-events-none border border-border overflow-hidden">
              <SiteHeader variant="orange" config={home} />
              <HomeContent config={home} />
              <SiteFooter config={home} contact={previewContact} />
            </div>
          )}
          <SettingsFields
            value={home as unknown as EditableValue}
            name="Página Inicial"
            onChange={(value) => {
              setHome(value as unknown as HomeSettings);
              setDirty(true);
            }}
          />
          {saveButton("landing_home", home, "Salvar Página Inicial")}
        </TabsContent>
        <TabsContent value="sobre" className="space-y-6">
          <SettingsFields
            value={sobre}
            name="Sobre"
            onChange={(value) => {
              setSobre(value);
              setDirty(true);
            }}
          />
          {saveButton("site_sobre", sobre, "Salvar Página Sobre")}
        </TabsContent>
        <TabsContent value="contato" className="space-y-6">
          <SettingsFields
            value={contato}
            name="Contato"
            onChange={(value) => {
              setContato(value);
              setDirty(true);
            }}
          />
          {saveButton("site_contato", contato, "Salvar Página Contato")}
        </TabsContent>
      </Tabs>
    </div>
  );
}
