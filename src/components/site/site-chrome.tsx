import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  ChevronDown,
  Menu,
  X,
  Phone,
  Mail,
  Youtube,
  Facebook,
  Instagram,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { homeSettingsQuery, homeDefaults, type HomeSettings } from "@/lib/home-settings";
import { ContentLink } from "@/components/site/home-content";
import seteLogo from "@/assets/sete-logo.png";
import seteLogoDark from "@/assets/sete-logo-dark.png";
import seteLogoFooter from "@/assets/sete-logo-footer.png";

function Brand({ config, logo }: { config: HomeSettings; logo: string }) {
  const logoSrc = config.brand.logo || logo;
  const label = [config.brand.name, config.brand.subtitle].filter(Boolean).join(" — ") || "SETE";
  return (
    <Link to="/" className="home-brand" aria-label={label}>
      <img src={logoSrc} alt={label} />
    </Link>
  );
}
export function SiteHeader({
  variant = "default",
  config: supplied,
}: { variant?: "default" | "orange"; config?: HomeSettings } = {}) {
  const { user } = useAuth();
  const { data } = useQuery(homeSettingsQuery);
  const config = supplied ?? data?.config ?? homeDefaults;
  const [open, setOpen] = useState(false);
  const nav = config.navigation;
  const links = (
    <>
      <Link to="/" activeOptions={{ exact: true }} activeProps={{ className: "home-nav-active" }}>
        {nav.home}
      </Link>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="home-nav-course">
            {nav.courses}
            <ChevronDown className="size-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          {config.categories.cards.map((card, index) => (
            <DropdownMenuItem asChild key={index}>
              <Link to="/cursos" search={{ categoria: card.category }}>
                {card.title}
              </Link>
            </DropdownMenuItem>
          ))}
          <DropdownMenuItem asChild>
            <Link to="/cursos">Todos os cursos</Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <Link to="/sobre">{nav.about}</Link>
      <Link to="/contato">{nav.contact}</Link>
    </>
  );
  return (
    <header className={`home-header ${variant === "orange" ? "home-header-orange" : ""}`}>
      <div className="home-container home-header-inner">
        <Brand config={config} logo={variant === "orange" ? seteLogo : seteLogoDark} />
        <nav className="home-desktop-nav" aria-label="Navegação principal">
          {links}
        </nav>
        <div className="home-header-actions">
          {user ? (
            <Button asChild size="sm" className="home-header-cta">
              <Link to="/aluno">{nav.student}</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="home-login">
                <Link to="/auth">{nav.login}</Link>
              </Button>
              <Button asChild size="sm" className="home-header-cta">
                <Link to="/auth" search={{ modo: "cadastro" }}>
                  {nav.signup}
                </Link>
              </Button>
            </>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="home-menu-toggle"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      {open && (
        <nav
          className="home-mobile-nav"
          aria-label="Navegação móvel"
          onClick={() => setOpen(false)}
        >
          {links}
        </nav>
      )}
    </header>
  );
}
export function SiteFooter({
  config: supplied,
  contact: suppliedContact,
}: { config?: HomeSettings; contact?: { phone: string; email: string; address: string } } = {}) {
  const { data } = useQuery(homeSettingsQuery);
  const config = supplied ?? data?.config ?? homeDefaults;
  const contact = suppliedContact ?? data?.contact;
  return (
    <footer className="home-footer">
      <div className="home-container">
        <div className="home-footer-grid">
          <div>
            <Brand config={config} logo={seteLogoFooter} />
            <p className="home-footer-tagline">{config.footer.tagline}</p>
          </div>
          <div className="home-footer-column">
            <h3>{config.footer.navigationTitle}</h3>
            <div className="home-footer-nav">
              <Link to="/">{config.navigation.home}</Link>
              <Link to="/cursos">{config.navigation.courses}</Link>
              <Link to="/sobre">{config.navigation.about}</Link>
              <Link to="/contato">{config.navigation.contact}</Link>
            </div>
          </div>
          <div className="home-footer-column">
            <h3>{config.footer.contactTitle}</h3>
            {contact?.phone && (
              <ContentLink
                href={`tel:${contact.phone.replace(/[^\d+]/g, "")}`}
                className="home-footer-contact"
              >
                <Phone />
                {contact.phone}
              </ContentLink>
            )}
            {contact?.email && (
              <ContentLink href={`mailto:${contact.email}`} className="home-footer-contact">
                <Mail />
                {contact.email}
              </ContentLink>
            )}
          </div>
          <div className="home-footer-column">
            <h3>{config.footer.socialTitle}</h3>
            <div className="home-socials">
              {[
                { key: "youtube", Icon: Youtube, title: "YouTube" },
                { key: "facebook", Icon: Facebook, title: "Facebook" },
                { key: "instagram", Icon: Instagram, title: "Instagram" },
              ].map(({ key, Icon, title }) => {
                const href = config.footer[key as "youtube" | "facebook" | "instagram"];
                return href ? (
                  <ContentLink href={href} key={key}>
                    <span aria-label={title}>
                      <Icon />
                    </span>
                  </ContentLink>
                ) : null;
              })}
            </div>
          </div>
        </div>
        <div className="home-footer-bottom">
          <span>
            © {new Date().getFullYear()} {config.footer.copyright}
          </span>
          <div>
            {config.footer.privacyUrl && (
              <ContentLink href={config.footer.privacyUrl}>{config.footer.privacyText}</ContentLink>
            )}
            {config.footer.termsUrl && (
              <ContentLink href={config.footer.termsUrl}>{config.footer.termsText}</ContentLink>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
