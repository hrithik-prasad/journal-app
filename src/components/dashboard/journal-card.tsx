import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { COLLECTIONS } from "@/config/collections";
import type { CollectionId, JournalStatus } from "@/lib/types";

interface JournalCardProps {
  slug: string;
  name: string;
  collectionId: string;
  pageCount: number;
  status: string;
  createdAt: string;
}

const STATUS_VARIANT: Record<
  JournalStatus,
  "default" | "secondary" | "outline"
> = {
  draft: "secondary",
  ready: "default",
  exported: "outline",
};

export function JournalCard({
  slug,
  name,
  collectionId,
  pageCount,
  status,
  createdAt,
}: JournalCardProps) {
  const collection = COLLECTIONS[collectionId as CollectionId];
  const date = new Date(createdAt).toLocaleDateString();

  return (
    <Link href={`/journals/${slug}/canvas`}>
      <Card className="transition-shadow hover:shadow-lg cursor-pointer">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <CardTitle className="font-journal-display text-lg">
              {name}
            </CardTitle>
            <Badge variant={STATUS_VARIANT[status as JournalStatus]}>
              {status}
            </Badge>
          </div>
          <CardDescription>{collection?.name}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>{pageCount} pages</span>
            <span>{date}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
