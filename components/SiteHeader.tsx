"use client";

import Link from "next/link";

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
          <Link href="/" className="brand">
            <span className="brand-mark">
              <span className="brand-pill" />
              <i className="dot dot-one" />
              <i className="dot dot-two" />
              <i className="dot dot-three" />
              <i className="dot dot-four" />
            </span>
            <span className="brand-name">img<em>exa</em></span>
          </Link>

          <button
            className="mobile-menu-button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
          >
            ☰
          </button>

          <nav className={menuOpen ? "nav-links open" : "nav-links"}>
            <Link className={cls("/")} href="/">Home</Link>
            <Link className={cls("/about")} href="/about">About</Link>
            <div className="nav-dropdown">
              <Link className={cls("/tools")} href="/tools">Image Tools <span>⌄</span></Link>
              <div className="dropdown-menu">
                <Link href={toolRoutes["Convert PNG to JPG"]}>⇄　PNG to JPG</Link>
                <Link href={toolRoutes["JPG to PNG"]}>⇄　JPG to PNG</Link>
                <Link href={toolRoutes["Image Compressor"]}>⇩　Image Compressor</Link>
                <Link href={toolRoutes["Image Resizer"]}>↗　Image Resizer</Link>
                <Link href={toolRoutes["Background Remover"]}>♙　Background Remover</Link>
                <Link href={toolRoutes["Convert to WebP"]}>Convert to WebP</Link>
                <Link href={toolRoutes["Rotate and Flip"]}>Rotate and Flip</Link>
                <Link href={toolRoutes["Black and White"]}>Black and White</Link>
              </div>
            </div>
            <Link className={cls("/contact")} href="/contact">Contact</Link>
          </nav>

          <div className="nav-actions">
            <Link href="/tools" className="start-button">Start Free</Link>
          </div>
        </div>
      </header>
  );
}
