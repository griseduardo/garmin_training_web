import type { ReactNode } from "react";

type CardProps = {
  title?: string;
  children: ReactNode;
};

export default function Card({ title, children }: CardProps) {
  return (
    <section className="rounded-xl border border-card-border bg-card p-4 text-foreground">
      {title && <h2 className="mb-3 text-base font-semibold text-card-title">{title}</h2>}
      {children}
    </section>
  );
}
