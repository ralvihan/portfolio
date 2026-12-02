import { Link } from "react-router-dom";

export default function Breadcrumb({ to, backLabel, currentLabel }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-2 font-[var(--font-mono)] text-sm"
    >
      <Link
        to={to}
        className="text-[var(--color-muted)] transition-colors hover:text-[var(--color-ink)]"
      >
        ← {backLabel}
      </Link>
      <span aria-hidden="true" className="text-[var(--color-muted)]">
        /
      </span>
      <span aria-current="page" className="text-[var(--color-ink)]">
        {currentLabel}
      </span>
    </nav>
  );
}
