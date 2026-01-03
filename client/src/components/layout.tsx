import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useTheme } from "@/lib/theme";
import { useTranslation } from "@/lib/i18n";
import { Package, Truck, MapPin, User, LogOut, Sun, Moon, Menu, X, Shield, Send, MessageSquare, Globe, Download } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

function Logo() {
  return (
    <Link href="/">
      <div className="flex items-center gap-3 cursor-pointer" data-testid="link-home-logo">
        <div className="w-12 h-9 bg-gradient-to-r from-accent to-orange-300 rounded-md flex items-center justify-center">
          <span className="text-primary font-black text-sm">FDX</span>
        </div>
        <div className="hidden sm:block">
          <div className="font-extrabold text-lg leading-tight">FedExpress</div>
          <div className="text-xs text-muted-foreground">Reliable global shipping</div>
        </div>
      </div>
    </Link>
  );
}

function LanguageToggle() {
  const { language, setLanguage } = useTranslation();
  
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="text-primary-foreground/90 hover:text-accent hover:bg-white/10">
          <Globe className="h-5 w-5" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => setLanguage("en")} className={language === "en" ? "bg-accent/10" : ""}>
          English
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => setLanguage("es")} className={language === "es" ? "bg-accent/10" : ""}>
          Español
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      className="text-primary-foreground/90 hover:text-accent hover:bg-white/10"
      data-testid="button-theme-toggle"
    >
      {theme === "light" ? (
        <Moon className="h-5 w-5" />
      ) : (
        <Sun className="h-5 w-5" />
      )}
    </Button>
  );
}

function NavLinks({ onItemClick }: { onItemClick?: () => void }) {
  const [location] = useLocation();
  const { isAuthenticated, isAdmin, logout } = useAuth();
  const { t } = useTranslation();

  const links = [
    { href: "/", label: t("nav_home") },
    { href: "/services", label: t("nav_services") },
    { href: "/tracking", label: t("nav_track") },
    { href: "/about", label: t("nav_about") },
  ];

  const isActive = (href: string) => {
    if (href === "/") return location === "/";
    return location.startsWith(href);
  };

  return (
    <>
      {links.map((link) => (
        <Link key={link.href} href={link.href}>
          <span
            className={`font-semibold transition-colors cursor-pointer ${
              isActive(link.href)
                ? "text-accent"
                : "text-primary-foreground/90 hover:text-accent"
            }`}
            onClick={onItemClick}
            data-testid={`link-nav-${link.label.toLowerCase()}`}
          >
            {link.label}
          </span>
        </Link>
      ))}
      {isAuthenticated ? (
        <>
          <Link href="/dashboard">
            <span
              className={`font-semibold transition-colors cursor-pointer ${
                isActive("/dashboard")
                  ? "text-accent"
                  : "text-primary-foreground/90 hover:text-accent"
              }`}
              onClick={onItemClick}
              data-testid="link-nav-dashboard"
            >
              {t("nav_dashboard")}
            </span>
          </Link>
          {isAdmin && (
            <Link href="/admin">
              <span
                className={`font-semibold transition-colors cursor-pointer flex items-center gap-1 ${
                  isActive("/admin")
                    ? "text-accent"
                    : "text-primary-foreground/90 hover:text-accent"
                }`}
                onClick={onItemClick}
                data-testid="link-nav-admin"
              >
                <Shield className="h-4 w-4" />
                Admin
              </span>
            </Link>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              logout();
              onItemClick?.();
            }}
            className="font-semibold text-primary-foreground/90 hover:text-accent hover:bg-white/10"
            data-testid="button-logout"
          >
            <LogOut className="h-4 w-4 mr-1" />
            {t("nav_logout")}
          </Button>
        </>
      ) : (
        <div className="flex items-center gap-2">
          <Link href="/login">
            <Button
              className={`${isActive("/login") ? "bg-accent text-accent-foreground" : "bg-white/10 text-primary-foreground hover:bg-white/20"}`}
              size="sm"
              onClick={onItemClick}
              data-testid="link-nav-login"
            >
              <User className="h-4 w-4 mr-1" />
              {t("nav_login")}
            </Button>
          </Link>
          <Link href="/register">
            <Button
              variant="outline"
              size="sm"
              onClick={onItemClick}
              className="border-white/20 text-primary-foreground hover:bg-white/10"
              data-testid="link-nav-register"
            >
              Register
            </Button>
          </Link>
        </div>
      )}
    </>
  );
}

export function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-r from-primary to-primary/85 text-primary-foreground shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Logo />
          
          <nav className="hidden md:flex items-center gap-6">
            <NavLinks />
            <div className="flex items-center gap-2">
              <LanguageToggle />
              <ThemeToggle />
            </div>
          </nav>

          <div className="flex md:hidden items-center gap-2">
            <LanguageToggle />
            <ThemeToggle />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav className="md:hidden pb-4 flex flex-col gap-3">
            <NavLinks onItemClick={() => setMobileMenuOpen(false)} />
          </nav>
        )}
      </div>
    </header>
  );
}

function Footer() {
  const { isAdmin } = useAuth();
  return (
    <footer className="mt-auto bg-card border-t border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-7 bg-gradient-to-r from-accent to-orange-300 rounded flex items-center justify-center">
                <span className="text-primary font-black text-xs">FDX</span>
              </div>
              <span className="font-bold text-lg">FedExpress</span>
            </div>
            <p className="text-muted-foreground text-sm max-w-md">
              This is a demonstration project showcasing shipping logistics functionality. 
              Not affiliated with or endorsed by FedEx or DHL.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Quick Links</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <Link href="/services"><span className="hover:text-accent cursor-pointer" data-testid="link-footer-services">Our Services</span></Link>
              <Link href="/tracking"><span className="hover:text-accent cursor-pointer" data-testid="link-footer-tracking">Track Package</span></Link>
              <Link href="/about"><span className="hover:text-accent cursor-pointer" data-testid="link-footer-about">About Us</span></Link>
              {isAdmin && (
                <a href="/api/download-source" download className="hover:text-accent cursor-pointer flex items-center gap-2" data-testid="link-download-source">
                  <Download className="h-4 w-4" />
                  Download Source Code
                </a>
              )}
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-3">Features</h4>
            <div className="flex flex-col gap-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-accent" />
                Express Shipping
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-accent" />
                Real-time Tracking
              </div>
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-accent" />
                Global Delivery
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border text-center text-sm text-muted-foreground">
          <p>Reliable global shipping. Built with love.</p>
        </div>
      </div>
    </footer>
  );
}

export function Layout({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{role: 'bot' | 'user', content: string}[]>([
    { role: 'bot', content: t('chat_welcome') }
  ]);
  const [inputValue, setInputValue] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages, isChatOpen]);

  const handleWhatsApp = () => {
    window.open("https://wa.me/56986785409", "_blank");
  };

    // Integrated AI Assistant logic
    const handleSendMessage = async (e?: React.FormEvent) => {
      e?.preventDefault();
      if (!inputValue.trim()) return;

      const userMessage = inputValue;
      setChatMessages(prev => [...prev, { role: 'user', content: userMessage }]);
      setInputValue("");

      try {
        const response = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: userMessage }),
        });

        if (!response.ok) throw new Error("Failed to get AI response");

        const data = await response.json();
        setChatMessages(prev => [...prev, { role: 'bot', content: data.reply }]);
      } catch (error) {
        console.error("AI Assistant Error:", error);
        setChatMessages(prev => [...prev, { role: 'bot', content: "I'm sorry, I'm having trouble connecting to the AI assistant. Please try again later." }]);
      }
    };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      
      <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-[100]">
        <button 
          onClick={handleWhatsApp}
          className="bg-[#25D366] text-white p-3 rounded-full shadow-lg hover:scale-110 transition-transform flex items-center justify-center w-12 h-12"
          aria-label="WhatsApp Support"
        >
          <svg className="w-6 h-6 fill-current" viewBox="0 0 24 24">
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
          </svg>
        </button>
        <button 
          onClick={() => setIsChatOpen(!isChatOpen)}
          className="bg-primary text-white p-3 rounded-full shadow-lg hover:scale-110 transition-transform flex items-center justify-center w-12 h-12"
          aria-label="Live Chat Support"
        >
          {isChatOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
        </button>
      </div>

      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed bottom-24 right-6 w-80 sm:w-96 z-[100]"
          >
            <Card className="shadow-2xl border-primary/20">
              <CardHeader className="bg-primary text-white p-4 rounded-t-lg">
                <CardTitle className="text-lg flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  FedExpress Support
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div 
                  ref={scrollRef}
                  className="h-80 overflow-y-auto p-4 space-y-4 bg-muted/30"
                >
                  {chatMessages.map((msg, idx) => (
                    <div 
                      key={idx}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[80%] p-3 rounded-lg text-sm ${
                        msg.role === 'user' 
                          ? 'bg-primary text-white rounded-br-none' 
                          : 'bg-white border border-border rounded-bl-none'
                      }`}>
                        {msg.content}
                      </div>
                    </div>
                  ))}
                </div>
                <form 
                  onSubmit={handleSendMessage}
                  className="p-3 border-t bg-white flex gap-2"
                >
                  <Input 
                    placeholder={t('chat_placeholder')}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    className="flex-1"
                  />
                  <Button size="icon" type="submit">
                    <Send className="h-4 w-4" />
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
