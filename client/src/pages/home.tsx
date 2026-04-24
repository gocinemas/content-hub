import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { Moon, Sun, Laptop, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const brand = {
  name: "Human Agency",
};

function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark" | "system">(() => {
    return (localStorage.getItem("theme") as "light" | "dark" | "system") || "system";
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");
    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  const next = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
  const Icon = theme === "light" ? Sun : theme === "dark" ? Moon : Laptop;

  return (
    <Button variant="ghost" size="sm" className="h-8 w-8 rounded-full text-foreground/40 hover:text-foreground" onClick={() => setTheme(next)} data-testid="button-theme-toggle">
      <Icon className="h-4 w-4" />
    </Button>
  );
}

export function TopNav() {
  const [location] = useLocation();

  const items = [
    { href: "/", label: "Home" },
    { href: "/ai", label: "Services" },
    { href: "/ideas", label: "Knowledge Hub" },
    { href: "/newsletter", label: "Articles" },
    { href: "/case-studies", label: "Work" },
  ];

  return (
    <div className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border/40">
      <div className="mx-auto max-w-3xl px-8 h-16 flex items-center justify-between">
        <Link href="/" data-testid="link-home">
          <span className="text-sm font-medium" data-testid="text-brand">{brand.name}</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex" data-testid="nav-primary">
          {items.map((it) => {
            const active = location === it.href;
            return (
              <Link key={it.href} href={it.href} data-testid={`link-nav-${it.label.toLowerCase()}`} className={`text-sm transition-colors ${active ? "text-foreground font-medium" : "text-foreground/45 hover:text-foreground"}`}>
                {it.label}
              </Link>
            );
          })}
        </nav>
        <ThemeToggle />
      </div>
    </div>
  );
}

const links = [
  {
    label: "Miru",
    desc: "All my AI experiments",
    href: "https://miru.humanagency.co",
    external: true,
  },
  {
    label: "Live Tweets",
    desc: "What I'm thinking in real time",
    href: "https://twitter.com/humanagency",
    external: true,
  },
  {
    label: "Ideas Database",
    desc: "AI use cases, frameworks & templates",
    href: "/ideas",
    external: false,
  },
  {
    label: "Newsletter",
    desc: "Field reports on AI & IT strategy",
    href: "/newsletter",
    external: false,
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen" data-testid="page-home">
      <TopNav />

      <main className="mx-auto max-w-3xl px-8">
        <section className="pt-20 pb-10" data-testid="section-hero">
          <h1 className="text-2xl font-serif tracking-tight mb-2 text-foreground">Human Agency</h1>
          <p className="text-sm text-foreground/45 font-light">AI consultancy · London</p>
        </section>

        <section className="space-y-2 pb-20" data-testid="section-links">
          {links.map((item) => {
            const Tag = item.external ? "a" : Link;
            const props = item.external
              ? { href: item.href, target: "_blank", rel: "noopener noreferrer" }
              : { href: item.href };

            return (
              <Tag
                key={item.label}
                {...(props as any)}
                className="flex items-center justify-between p-5 rounded-xl border border-border/40 hover:border-foreground/20 hover:bg-foreground/[0.02] transition-all group"
                data-testid={`link-${item.label.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <div>
                  <p className="text-sm font-medium group-hover:text-foreground transition-colors">{item.label}</p>
                  <p className="text-xs text-foreground/40 font-light mt-0.5">{item.desc}</p>
                </div>
                <ArrowUpRight className="w-4 h-4 text-foreground/25 group-hover:text-foreground/60 transition-colors flex-shrink-0" />
              </Tag>
            );
          })}
        </section>
      </main>

      <footer className="border-t border-border/40 py-6" data-testid="footer">
        <div className="mx-auto max-w-3xl px-8 text-xs text-foreground/25 font-light">
          © {new Date().getFullYear()} Human Agency
        </div>
      </footer>
    </div>
  );
}
