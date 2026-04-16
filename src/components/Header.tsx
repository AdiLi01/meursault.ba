import { Menu, Search, User, X } from "lucide-react";
import { useState, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useSession } from "@/queries/useAuth";
import { LoginModal } from "@/components/auth/LoginModal";
import { UserMenuDropdown } from "@/components/auth/UserMenuDropdown";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

const navHash = [
  { label: "Naslovna", to: "/", hash: undefined },
  { label: "Članci", to: "/clanci", hash: undefined as string | undefined },
  { label: "O nama", to: "/", hash: "o-nama" },
  { label: "Kontakt", to: "/", hash: "kontakt" },
];

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [loginModalOpen, setLoginModalOpen] = useState(false);

  const { data: session, isLoading } = useSession();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen || searchOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen, searchOpen]);

  useEffect(() => {
    const redirect = searchParams.get("redirect");
    if (redirect && !session && !isLoading) {
      setLoginModalOpen(true);
    }
  }, [searchParams, session, isLoading]);

  const closeAll = () => {
    setMenuOpen(false);
    setSearchOpen(false);
  };

  return (
    <>
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled ? "bg-background/80 backdrop-blur-xl shadow-sm" : "bg-background/60 backdrop-blur-md"
        } border-b border-border/50`}
      >
        <div className="container flex items-center justify-between h-16">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(!menuOpen);
                setSearchOpen(false);
              }}
              className="text-foreground hover:text-primary transition-all duration-200 hover:scale-110"
              aria-label="Otvori meni"
            >
              <Menu className="w-6 h-6" />
            </button>
            <Link to="/" className="font-display text-xl font-semibold text-foreground hover:text-primary transition-colors">
              meursault.ba
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            {navHash.map((item) => {
              if (item.label === "Članci") {
                return session ? (
                  <Link
                    key={item.label}
                    to="/clanci"
                    className="relative text-sm font-medium text-muted-foreground hover:text-primary transition-colors duration-200 after:content-[''] after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-primary after:transition-all after:duration-300 hover:after:w-full"
                  >
                    {item.label}
                  </Link>
                ) : (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setLoginModalOpen(true)}
                    className="relative text-sm font-medium text-muted-foreground hover:text-primary transition-colors duration-200 after:content-[''] after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-primary after:transition-all after:duration-300 hover:after:w-full"
                  >
                    {item.label}
                  </button>
                );
              }
              const href = item.hash ? `${item.to}#${item.hash}` : item.to;
              return (
                <Link
                  key={item.label}
                  to={href}
                  className="relative text-sm font-medium text-muted-foreground hover:text-primary transition-colors duration-200 after:content-[''] after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-[2px] after:bg-primary after:transition-all after:duration-300 hover:after:w-full"
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setSearchOpen(!searchOpen);
                setMenuOpen(false);
              }}
              className="p-2 text-foreground hover:text-primary hover:bg-primary/10 rounded-full transition-all duration-200"
              aria-label="Pretraži"
            >
              <Search className="w-5 h-5" />
            </button>
            {isLoading ? (
              <Skeleton className="h-9 w-9 rounded-full" />
            ) : session ? (
              <UserMenuDropdown user={session.user} />
            ) : (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="rounded-full"
                onClick={() => setLoginModalOpen(true)}
                aria-label="Prijava"
              >
                <User className="w-5 h-5" />
              </Button>
            )}
          </div>
        </div>

        {searchOpen && (
          <div className="absolute top-full left-0 right-0 bg-background border-b border-border shadow-lg animate-slide-down">
            <div className="container py-4">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  type="text"
                  placeholder="Pretražite članke, teme, autore..."
                  className="w-full pl-12 pr-12 py-3 rounded-full border border-border bg-secondary text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      <LoginModal open={loginModalOpen} onClose={() => setLoginModalOpen(false)} />

      {(menuOpen || searchOpen) && (
        <div
          className="fixed inset-0 bg-foreground/40 backdrop-blur-sm z-40 transition-opacity"
          onClick={closeAll}
          aria-hidden
        />
      )}

      <div
        className={`fixed top-0 left-0 h-full w-[350px] max-w-[85vw] bg-background z-50 shadow-2xl transition-transform duration-350 ${
          menuOpen ? "translate-x-0 animate-slide-in-left" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between p-6 border-b border-border">
          <span className="font-display text-lg font-semibold text-foreground">meursault.ba</span>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            className="p-2 text-foreground hover:text-primary hover:bg-primary/10 rounded-full transition-all"
            aria-label="Zatvori meni"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="p-6 flex flex-col gap-1">
          {navHash.map((item) => {
            if (item.label === "Članci") {
              return session ? (
                <Link
                  key={item.label}
                  to="/clanci"
                  className="px-4 py-3 text-base font-medium text-foreground hover:text-primary hover:bg-primary/5 rounded-lg transition-all duration-200"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ) : (
                <button
                  key={item.label}
                  type="button"
                  className="px-4 py-3 text-left text-base font-medium text-foreground hover:text-primary hover:bg-primary/5 rounded-lg transition-all duration-200"
                  onClick={() => {
                    setMenuOpen(false);
                    setLoginModalOpen(true);
                  }}
                >
                  {item.label}
                </button>
              );
            }
            const href = item.hash ? `${item.to}#${item.hash}` : item.to;
            return (
              <Link
                key={item.label}
                to={href}
                className="px-4 py-3 text-base font-medium text-foreground hover:text-primary hover:bg-primary/5 rounded-lg transition-all duration-200"
                onClick={() => setMenuOpen(false)}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
};

export default Header;
