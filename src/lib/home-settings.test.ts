import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { homeDefaults, mergeHomeSettings, safeHref } from "./home-settings";

describe("editable homepage configuration", () => {
  test("saved homepage takes precedence over legacy values", () => {
    const edited = structuredClone(homeDefaults);
    edited.hero.title = "Nova formação";
    edited.sections = [...edited.sections].reverse();
    const first = edited.sections[0];
    if (!first) throw new Error("Missing section");
    first.visible = false;
    const merged = mergeHomeSettings([
      { chave: "landing_home", valor: edited },
      { chave: "landing_hero", valor: { title: "Antigo" } },
    ]);
    assert.equal(merged.hero.title, "Nova formação");
    assert.equal(merged.sections[0]?.id, "instituicao");
    assert.equal(merged.sections[0]?.visible, false);
  });
  test("keeps existing administrator content before first full save", () => {
    const config = mergeHomeSettings([
      { chave: "landing_hero", valor: { title: "Meu título", description: "Minha descrição" } },
      { chave: "landing_institucional", valor: { imagem_url: "/foto.jpg" } },
    ]);
    assert.equal(config.hero.title, "Meu título");
    assert.equal(config.hero.description, "Minha descrição");
    assert.equal(
      config.sections.find((section) => section.id === "instituicao")?.image,
      "/foto.jpg",
    );
  });
  test("rejects unsafe link protocols", () => {
    assert.equal(safeHref("javascript:alert(1)"), "");
    assert.equal(safeHref("//example.com"), "");
    assert.equal(
      safeHref("/cursos?categoria=formacao-teologica"),
      "/cursos?categoria=formacao-teologica",
    );
    assert.equal(safeHref("https://example.com"), "https://example.com");
  });
});
