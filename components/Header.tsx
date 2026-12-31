import Link from "next/link";
import NavLinks from "@/components/NavLinks";

export default function Header() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 bg-header px-5 py-4 text-header-text">
      <Link href="/" className="text-lg font-semibold">
        Garmin Training
      </Link>
      <NavLinks />
    </header>
  );
}
