import { Link } from "react-router";

export default function NotFound() {
  return (
    <section className="flex min-h-screen flex-col items-center justify-center gap-4 text-center">
      <h1 className="text-8xl font-extrabold text-primary">404</h1>
      <p className="text-muted">This page doesn't exist.</p>
      <Link
        to="/"
        className="rounded-full bg-accent px-6 py-2 font-semibold text-bg"
      >
        Back home
      </Link>
    </section>
  );
}