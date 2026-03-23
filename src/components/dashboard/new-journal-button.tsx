import { Plus } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function NewJournalButton() {
  return (
    <Link href="/journals/new">
      <Button size="lg" className="gap-2">
        <Plus className="size-4" />
        New Journal
      </Button>
    </Link>
  );
}
