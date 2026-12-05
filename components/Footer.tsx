import Link from "next/link";

interface FooterProps {
  courseName?: string;
}

export default function Footer({ courseName = "CS4032 Web Programming" }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-lg font-bold text-slate-900">
            Prep<span className="text-brand-600">Track</span>
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Practice smarter, one problem at a time.
          </p>
        </div>

        <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-600">
          <Link href="/problems" className="hover:text-brand-600">Problems</Link>
          <Link href="/dashboard" className="hover:text-brand-600">Dashboard</Link>
          <Link href="/mock-interview" className="hover:text-brand-600">Mock Interview</Link>
          <Link href="/about" className="hover:text-brand-600">About</Link>
        </div>

        <p className="text-sm text-slate-500">
          © {year} PrepTrack · {courseName}
        </p>
      </div>
    </footer>
  );
}
