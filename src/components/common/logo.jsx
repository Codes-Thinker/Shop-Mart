import { Link } from "react-router";

export default function Logo({ className = "text-2xl" }) {
  return (
    <Link
      to="/"
      className={`shrink-0 whitespace-nowrap font-heading font-extrabold tracking-tight ${className}`}
    >
      Shop<span className="text-primary">-</span>
      <span className="text-accent">Mart</span>
    </Link>
  );
}