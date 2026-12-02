import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  Users,
  GraduationCap,
  Sprout,
  ArrowRight,
  CalendarDays,
  Monitor,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { safeHref, type HomeSettings, type HomeButton } from "@/lib/home-settings";

export function ContentLink({
  href,
  children,
  className,
}: {
  href: string;
  children: ReactNode;
  className?: string;
}) {
  const clean = safeHref(href);
  if (!clean) return <span className={className}>{children}</span>;
  const [path, query] = clean.split("?");
  if (path === "/cursos")
    return (
      <Link
        to="/cursos"
        search={query ? { categoria: new URLSearchParams(query).get("categoria") ?? "" } : {}}
        className={className}
      >
        {children}
      </Link>
    );
  if (path?.startsWith("/cursos/"))
    return (
      <Link to="/cursos/$slug" params={{ slug: path.slice(8) }} className={className}>
        {children}
      </Link>
    );
  if (path === "/sobre")
    return (
      <Link to="/sobre" className={className}>
        {children}
      </Link>
    );
  if (path === "/contato")
    return (
      <Link to="/contato" className={className}>
        {children}
      </Link>
    );
  if (path === "/")
    return (
      <Link to="/" className={className}>
        {children}
      </Link>
    );
  if (path === "/aluno")
    return (
      <Link to="/aluno" className={className}>
        {children}
      </Link>
    );
  if (path === "/auth")
    return (
      <Link
        to="/auth"
        search={query?.includes("cadastro") ? { modo: "cadastro" } : {}}
        className={className}
      >
        {children}
      </Link>
    );
  return (
    <a
      href={clean}
      className={className}
      {...(clean.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </a>
  );
}
export function HomeIcon({ name, className }: { name: string; className?: string }) {
  const Icon =
    name === "users"
      ? Users
      : name === "graduation"
        ? GraduationCap
        : name === "sprout"
          ? Sprout
          : BookOpen;
  return <Icon className={className} strokeWidth={1.8} />;
}
function Action({
  button,
  variant = "solid",
  arrow = false,
}: {
  button: HomeButton;
  variant?: "solid" | "outline" | "light";
  arrow?: boolean;
}) {
  if (!button.text || !safeHref(button.href)) return null;
  return (
    <Button
      asChild
      size="sm"
      variant={variant === "outline" ? "outline" : "default"}
      className={`home-action home-action-${variant}`}
    >
      <ContentLink href={button.href}>
        {button.text}
        {arrow && <ArrowRight className="size-4" />}
      </ContentLink>
    </Button>
  );
}
export function HomeHero({ config }: { config: HomeSettings["hero"] }) {
  return (
    <section className="home-hero">
      <img
        className="home-hero-photo"
        src={config.image}
        alt={config.imageAlt}
        fetchPriority="high"
      />
      <div className="home-hero-shade" />
      <div className="home-container home-hero-inner">
        <h1>
          {config.title.split("\n").map((line, index) => (
            <span key={index} className={index % 2 === 1 ? "home-highlight" : ""}>
              {line}
            </span>
          ))}
        </h1>
        <div className="home-hero-rule" />
        <p>{config.description}</p>
        <div className="home-actions">
          <Action button={config.primary} arrow />
          <Action button={config.secondary} variant="outline" />
        </div>
      </div>
    </section>
  );
}
export function HomeContent({ config }: { config: HomeSettings }) {
  return (
    <main className="home-content">
      <HomeHero config={config.hero} />
      {config.categories.visible && (
        <section className="home-categories home-container">
          <div className="home-section-heading">
            <h2>{config.categories.title}</h2>
            <p>{config.categories.description}</p>
          </div>
          <div className="home-category-grid">
            {config.categories.cards.map((card, index) => (
              <article className="home-category" key={index}>
                <ContentLink
                  href={`/cursos?categoria=${encodeURIComponent(card.category)}`}
                  className="home-category-photo"
                >
                  <img src={card.image} alt={card.title} loading="lazy" />
                </ContentLink>
                <div className="home-category-copy">
                  <span className="home-icon-circle">
                    <HomeIcon name={card.icon} />
                  </span>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                  <ContentLink
                    href={`/cursos?categoria=${encodeURIComponent(card.category)}`}
                    className="home-text-link"
                  >
                    {card.button}
                    <ArrowRight className="size-3.5" />
                  </ContentLink>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
      {config.values.visible && (
        <section className="home-values">
          <div className="home-container home-values-grid">
            <div className="home-values-intro">
              <h2>{config.values.title}</h2>
              <p>{config.values.description}</p>
            </div>
            {config.values.items.map((item, index) => (
              <div className="home-value" key={index}>
                <span className="home-icon-circle">
                  <HomeIcon name={item.icon} />
                </span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            ))}
          </div>
        </section>
      )}
      <div className="home-programs">
        {config.sections
          .filter((section) => section.visible)
          .map((section) => (
            <section
              key={section.id}
              className={`home-program home-image-${section.imageSide} ${section.id === "instituicao" ? "home-institution" : ""}`}
            >
              <div className="home-program-photo">
                <img src={section.image} alt={section.imageAlt} loading="lazy" />
              </div>
              <div className="home-program-body">
                <div className="home-program-copy">
                  {section.eyebrow && <p className="home-eyebrow">{section.eyebrow}</p>}
                  <h2>{section.title}</h2>
                  <p className="home-program-description">{section.description}</p>
                  <Action
                    button={section.button}
                    arrow
                    variant={section.id === "instituicao" ? "outline" : "solid"}
                  />
                </div>
                {section.items.length > 0 && (
                  <ul className="home-program-list">
                    {section.items.map((item, index) => (
                      <li key={index}>
                        <span aria-hidden="true">✓</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
                {section.details.length > 0 && (
                  <ul className="home-program-details">
                    {section.details.map((detail, index) => {
                      const Icon = index === 0 ? CalendarDays : index === 1 ? Monitor : Users;
                      return (
                        <li key={index}>
                          <Icon className="size-5" />
                          <span>{detail}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            </section>
          ))}
      </div>
      {config.cta.visible && (
        <section className="home-cta">
          <div className="home-container home-cta-inner">
            <BookOpen className="home-cta-icon" strokeWidth={1.5} />
            <div className="home-cta-copy">
              <h2>{config.cta.title}</h2>
              <p>{config.cta.description}</p>
            </div>
            <div className="home-actions">
              <Action button={config.cta.primary} variant="light" />
              <Action button={config.cta.secondary} variant="outline" />
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
