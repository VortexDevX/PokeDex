import { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  Search,
  Swords,
  Users,
  Scale,
  Shuffle,
  Gamepad2,
  Zap,
  Sparkles,
  BookOpen,
  Menu,
  X,
} from "lucide-react";
import "./Header.css";

interface HeaderProps {
  theme: "dark" | "light";
  onThemeToggle: () => void;
}

const navItems = [
  { to: "/", icon: Search, label: "Pokémon", end: true },
  { to: "/types", icon: Swords, label: "Types" },
  { to: "/team-builder", icon: Users, label: "Team" },
  { to: "/compare", icon: Scale, label: "Compare" },
  { to: "/random", icon: Shuffle, label: "Random" },
  { to: "/game", icon: Gamepad2, label: "Game" },
  { to: "/damage-calc", icon: Zap, label: "Calc" },
  { to: "/shiny-simulator", icon: Sparkles, label: "Shiny" },
];

const mobileNavItems = [
  { to: "/", icon: Search, label: "Pokémon", end: true },
  { to: "/types", icon: Swords, label: "Types" },
  { to: "/team-builder", icon: Users, label: "Team Builder" },
  { to: "/compare", icon: Scale, label: "Compare" },
  { to: "/random", icon: Shuffle, label: "Random" },
  { to: "/game", icon: Gamepad2, label: "Guess Game" },
  { to: "/damage-calc", icon: Zap, label: "Damage Calc" },
  { to: "/shiny-simulator", icon: Sparkles, label: "Shiny Simulator" },
  { to: "/generations", icon: BookOpen, label: "Generations" },
];

export function Header({ theme, onThemeToggle }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  // Close mobile menu on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  return (
    <header className="header">
      <div className="container header-content">
        <Link to="/" className="logo">
          <div className="logo-icon">
            <Zap size={20} />
          </div>
          <span className="logo-text">PokéDex</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="nav nav-desktop">
          {navItems.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `nav-link ${isActive ? "active" : ""}`
              }
              end={end}
            >
              <Icon size={14} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="header-actions">
          <button
            className="theme-toggle"
            onClick={onThemeToggle}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? "☀️" : "🌙"}
          </button>

          {/* Hamburger Menu Button */}
          <button
            className={`hamburger ${mobileMenuOpen ? "open" : ""}`}
            onClick={toggleMobileMenu}
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Overlay */}
      <div
        className={`mobile-nav-overlay ${mobileMenuOpen ? "open" : ""}`}
        onClick={() => setMobileMenuOpen(false)}
      />

      {/* Mobile Navigation Drawer */}
      <nav className={`nav-mobile ${mobileMenuOpen ? "open" : ""}`}>
        <div className="mobile-nav-header">
          <span className="mobile-nav-title">Menu</span>
          <button
            className="mobile-nav-close"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X size={18} />
          </button>
        </div>
        <div className="mobile-nav-links">
          {mobileNavItems.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `mobile-nav-link ${isActive ? "active" : ""}`
              }
              end={end}
            >
              <span className="mobile-nav-icon">
                <Icon size={20} />
              </span>
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </header>
  );
}
