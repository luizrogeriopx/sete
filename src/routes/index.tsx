import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { SiteHeader, SiteFooter } from "@/components/site/site-chrome";
import { HomeContent } from "@/components/site/home-content";
import { homeSettingsQuery } from "@/lib/home-settings";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(homeSettingsQuery),
  head: ({ loaderData }) => {
    const title = "SETE — Formação Teológica e Ministerial";
    const description =
      loaderData?.config.hero.description.replace(/\n/g, " ") ??
      "Seminário Teológico Esperança: formação bíblica e ministerial para servir à Igreja de Cristo.";
    const image = loaderData?.config.hero.image;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
        ...(image?.startsWith("https://")
          ? [
              { property: "og:image", content: image },
              { name: "twitter:image", content: image },
            ]
          : []),
      ],
    };
  },
  errorComponent: ({ error, reset }) => (
    <div className="p-10 text-center" role="alert">
      <h1>A página inicial não carregou</h1>
      <p>{error instanceof Error ? error.message : "Tente novamente em instantes."}</p>
      <Button onClick={reset}>Tentar novamente</Button>
    </div>
  ),
  notFoundComponent: () => <p>Página não encontrada.</p>,
  component: Home,
});
function Home() {
  const { data } = useSuspenseQuery(homeSettingsQuery);
  return (
    <div className="sete-home">
      <SiteHeader variant="orange" config={data.config} />
      <HomeContent config={data.config} />
      <SiteFooter config={data.config} contact={data.contact} />
    </div>
  );
}
