"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigationLinks = [{ href: "/", label: "Dashboard" }];

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <nav aria-label="Navegação principal" className="flex gap-5 text-sm">
      {navigationLinks.map(({ href, label }) => (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className="border-b-2 border-transparent pb-0.5 aria-[current=page]:border-header-text"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
