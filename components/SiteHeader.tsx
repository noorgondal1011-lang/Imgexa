"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { toolRoutes } from "./toolRoutes";

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const cls = (path: string) => (pathname === path ? "active" : "");

  return (
    <header className="site-header">
        <div className="header-wave" />
        <div className="container navbar">
          <a href="/" className="brand">
            <span className="brand-mark">
              <span className="brand-pill" />
              <i className="dot dot-one" />
              <i className="dot dot-two" />
              <i className="dot dot-three" />
              <i className="dot dot-four" />
            </span>
            <span className="brand-name">img<em>exa</em></span>
          </a>

          <button
            className="mobile-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            ☰
          </button>

          <nav className={menuOpen ? "nav-links open" : "nav-links"}>
            <a className={cls("/")} href="/">Home</a>
            <a className={cls("/about")} href="/about">About</a>
            <div className="nav-dropdown">
              <a className={cls("/tools")} href="/tools">Image Tools <span>⌄</span></a>
              <div className="dropdown-menu">
                <a href={toolRoutes["Convert PNG to JPG"]}>⇄　PNG to JPG</a>
                <a href={toolRoutes["JPG to PNG"]}>⇄　JPG to PNG</a>
                <a href={toolRoutes["Image Compressor"]}>⇩　Image Compressor</a>
                <a href={toolRoutes["Image Resizer"]}>↗　Image Resizer</a>
                <a href={toolRoutes["Background Remover"]}>♙　Background Remover</a>
                <a href={toolRoutes["Convert to WebP"]}>Convert to WebP</a>
                <a href={toolRoutes["Rotate and Flip"]}>Rotate and Flip</a>
                <a href={toolRoutes["Black and White"]}>Black and White</a>
              </div>
            </div>
            <a className={cls("/contact")} href="/contact">Contact</a>
          </nav>

          <div className="nav-actions">
            <a href="/tools" className="start-button">Start Free</a>
          </div>
        </div>
      </header>
  );
}
