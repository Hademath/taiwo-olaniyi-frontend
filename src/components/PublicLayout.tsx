import { useQuery } from "@tanstack/react-query";
import { Download, Menu, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { siteSettingsApi } from "../api";
import { PublicBrand } from "./Brand";
import { ThemeToggle } from "./ThemeToggle";
import "../public.css";

const currentYear = new Date().getFullYear();

export function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const settings = useQuery({ queryKey: ["public-site-settings"], queryFn: siteSettingsApi.publicGet, staleTime: 300_000 });
  const cvUrl = settings.data?.cv_url;

  return <div className="public-site">
    <header className="public-header">
      <PublicBrand />
      <button className="pub-mobile-menu-btn" aria-label="Open menu" onClick={() => setMenuOpen(true)}><Menu size={21} /></button>
      <nav className={`public-nav ${menuOpen ? "pub-nav-open" : ""}`} aria-label="Site navigation">
        <button className="pub-nav-close" aria-label="Close menu" onClick={() => setMenuOpen(false)}><X size={20} /></button>
        <NavLink to="/about" onClick={() => setMenuOpen(false)}>About Taiwo Olaniyi</NavLink>
        {cvUrl
          ? <a href={cvUrl} target="_blank" rel="noreferrer" className="pub-nav-cv" onClick={() => setMenuOpen(false)}><Download size={13} /> Download my CV</a>
          : <Link to="/cv" className="pub-nav-cv" onClick={() => setMenuOpen(false)}><Download size={13} /> Download my CV</Link>}
        <NavLink to="/research" onClick={() => setMenuOpen(false)}>View my research</NavLink>
        <NavLink to="/creative-works" onClick={() => setMenuOpen(false)}>Read my creative works</NavLink>
        <NavLink to="/industry" onClick={() => setMenuOpen(false)}>My industry engagements</NavLink>
        <NavLink to="/gallery" onClick={() => setMenuOpen(false)}>Gallery</NavLink>
        <ThemeToggle />
      </nav>
      {menuOpen && <div className="pub-nav-backdrop" onClick={() => setMenuOpen(false)} />}
    </header>
    <Outlet />
    <footer className="public-footer"><Link to="/" className="public-footer-brand">Taiwo Olaniyi</Link><span>Scholar, Writer &amp; Literary Critic</span><span>© {currentYear}</span></footer>
  </div>;
}
