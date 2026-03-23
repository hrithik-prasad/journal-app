import Link from "next/link";

export default function JournalsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border px-8 py-3">
        <div className="mx-auto max-w-6xl flex items-center gap-2 text-sm text-muted-foreground">
          <Link
            href="/"
            className="font-journal-display font-semibold text-foreground hover:text-primary transition-colors"
          >
            Musk Journal
          </Link>
          <span>/</span>
          <span>Journals</span>
        </div>
      </nav>
      {children}
    </div>
  );
}
