import { listJournals } from "@/actions/journal-actions";
import { JournalCard } from "@/components/dashboard/journal-card";
import { NewJournalButton } from "@/components/dashboard/new-journal-button";

export default async function DashboardPage() {
  const result = await listJournals();
  const journals = result.ok ? result.journals : [];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border px-8 py-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div>
            <h1 className="font-journal-display text-3xl font-bold text-foreground">
              Musk Journal
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Build beautiful print-ready journals
            </p>
          </div>
          <NewJournalButton />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-8 py-8">
        {journals.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <h2 className="font-journal-display text-2xl font-semibold text-foreground mb-2">
              No journals yet
            </h2>
            <p className="text-muted-foreground mb-6">
              Create your first journal to get started
            </p>
            <NewJournalButton />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {journals.map((journal) => (
              <JournalCard
                key={journal.id}
                slug={journal.slug}
                name={journal.name}
                collectionId={journal.collectionId}
                pageCount={journal.pageCount}
                status={journal.status}
                createdAt={journal.createdAt}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
