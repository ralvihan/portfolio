import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

function IconMenu() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 8h16M4 16h16" />
    </svg>
  );
}

function IconClose() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

const links = [
  { label: "Tech Stack", to: "/techstack", id: "techstack" },
  { label: "Projects", to: "/projects", id: "projects" },
  { label: "Experience", to: "/experience", id: "experience" },
  { label: "Certificates", to: "/certificates", id: "certificates" },
  { label: "About", to: "/about", id: "about" },
];

const ROW_HEIGHT = 44;
const ITEM_HEIGHT = 40;
const DESKTOP_FULL = 560;
const DESKTOP_COMPACT = 240;
const MOBILE_CLOSED = 176;
const MOBILE_MAX = 360;
const DESKTOP_BREAKPOINT = 640;
const SCROLL_THRESHOLD = 80;

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState(null);
  const [scrolled, setScrolled] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [viewport, setViewport] = useState(() =>
    typeof window === "undefined" ? 1280 : window.innerWidth
  );
  const [pill, setPill] = useState({ x: 0, w: 0, visible: false });
  const linkRefs = useRef({});

  const isDesktop = viewport >= DESKTOP_BREAKPOINT;
  const expanded = isDesktop && (!scrolled || hovered);

  useEffect(() => {
    const ids = ["home", ...links.map((l) => l.id)];
    const sections = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) {
          setActiveId(visible.target.id === "home" ? null : visible.target.id);
        }
      },
      { threshold: 0, rootMargin: "-45% 0px -45% 0px" }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SCROLL_THRESHOLD);
    const onResize = () => setViewport(window.innerWidth);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    setHovered(false);
  }, [scrolled]);

  useEffect(() => {
    if (isDesktop) setOpen(false);
  }, [isDesktop]);

  useLayoutEffect(() => {
    if (!isDesktop) return;

    const measure = () => {
      const el = activeId ? linkRefs.current[activeId] : null;
      if (!el) {
        setPill((prev) => ({ ...prev, visible: false }));
        return;
      }
      setPill({ x: el.offsetLeft, w: el.offsetWidth, visible: true });
    };

    measure();
    document.fonts?.ready.then(measure);
  }, [activeId, isDesktop]);

  const width = isDesktop
    ? expanded
      ? DESKTOP_FULL
      : DESKTOP_COMPACT
    : open
    ? Math.min(viewport - 32, MOBILE_MAX)
    : MOBILE_CLOSED;

  const height = isDesktop
    ? ROW_HEIGHT
    : open
    ? ROW_HEIGHT + links.length * ITEM_HEIGHT + 16
    : ROW_HEIGHT;

  const activeLabel = links.find((l) => l.id === activeId)?.label ?? "Portfolio";

  const handleIslandClick = () => {
    if (isDesktop && !expanded) setHovered(true);
  };

  return (
    <nav
      className={`pointer-events-none fixed inset-x-0 z-50 flex justify-center transition-[top] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${
        scrolled ? "top-3" : "top-[18px] sm:top-[22px]"
      }`}
    >
      <div
        onMouseEnter={() => isDesktop && setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => isDesktop && setHovered(true)}
        onBlur={() => setHovered(false)}
        onClick={handleIslandClick}
        style={{ width, height }}
        className="pointer-events-auto relative overflow-hidden rounded-[22px] bg-[var(--color-ink)] text-white shadow-[0_8px_30px_rgba(0,0,0,0.25)] transition-[width,height] duration-500 ease-[cubic-bezier(0.32,0.72,0,1)]"
      >
        <Link
          to="/"
          onClick={() => setOpen(false)}
          aria-label="Home"
          className="absolute left-1 top-1 z-10 flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-white"
        >
          <img
            src={`${import.meta.env.BASE_URL}favicon.svg`}
            alt="Logo"
            className="h-full w-full object-contain p-1"
          />
        </Link>

        {isDesktop ? (
          <>
            <div
              aria-hidden={!expanded}
              className={`absolute left-[52px] top-0 h-11 w-[500px] transition-[opacity,filter] duration-300 ${
                expanded ? "opacity-100" : "pointer-events-none opacity-0 blur-sm"
              }`}
            >
              <span
                className="absolute left-0 top-[6px] h-8 rounded-full bg-white/15 transition-[transform,width,opacity] duration-300 ease-out"
                style={{
                  width: pill.w,
                  transform: `translateX(${pill.x}px)`,
                  opacity: pill.visible ? 1 : 0,
                }}
              />
              <div className="flex h-full items-center justify-between font-[var(--font-mono)] text-sm text-white/70">
                {links.map((link) => (
                  <Link
                    key={link.to}
                    ref={(el) => {
                      linkRefs.current[link.id] = el;
                    }}
                    to={link.to}
                    className={`relative z-10 rounded-full px-3 py-1.5 transition-colors ${
                      activeId === link.id ? "text-white" : "hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            <div
              className={`absolute left-[52px] right-4 top-0 flex h-11 items-center justify-between font-[var(--font-mono)] text-sm transition-[opacity,filter] duration-300 ${
                expanded ? "pointer-events-none opacity-0 blur-sm" : "opacity-100"
              }`}
            >
              <span className="flex items-center gap-2 text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent-soft)]" />
                {activeLabel}
              </span>
              <span className="text-xs text-white/40">menu</span>
            </div>
          </>
        ) : (
          <>
            <button
              type="button"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="absolute right-0 top-0 flex h-11 w-11 items-center justify-center text-white"
            >
              {open ? <IconClose /> : <IconMenu />}
            </button>

            <div
              aria-hidden={!open}
              className={`absolute inset-x-0 top-11 flex flex-col px-3 pb-3 pt-1 font-[var(--font-mono)] text-sm text-white/70 transition-[opacity,filter] duration-300 ${
                open ? "opacity-100" : "pointer-events-none opacity-0 blur-sm"
              }`}
            >
              {links.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setOpen(false)}
                  tabIndex={open ? 0 : -1}
                  className={`flex h-10 items-center rounded-xl px-3 transition-colors ${
                    activeId === link.id
                      ? "bg-white/15 font-semibold text-white"
                      : "hover:bg-white/10 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </nav>
  );
}