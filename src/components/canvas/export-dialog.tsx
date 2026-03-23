"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { TrimSize } from "@/lib/types";

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  journalName: string;
  slug: string;
  pageCount: number;
  trimSize: TrimSize;
}

type ExportState = "idle" | "loading" | "done" | "error";

export function ExportDialog({
  open,
  onOpenChange,
  journalName,
  slug,
  pageCount,
  trimSize,
}: ExportDialogProps) {
  const [exportState, setExportState] = useState<ExportState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleExport = async () => {
    setExportState("loading");
    setErrorMessage(null);

    try {
      const response = await fetch(`/journals/${slug}/export`);
      if (!response.ok) {
        throw new Error(`Export failed: ${response.statusText}`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${journalName.replace(/[^a-zA-Z0-9]/g, "-")}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setExportState("done");
    } catch {
      setExportState("error");
      setErrorMessage(
        "Failed to generate PDF. Make sure the dev server is running.",
      );
    }
  };

  const handleClose = (isOpen: boolean) => {
    if (!isOpen) {
      setExportState("idle");
      setErrorMessage(null);
    }
    onOpenChange(isOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Export PDF</DialogTitle>
          <DialogDescription>
            Generate a print-ready PDF for{" "}
            <span className="font-medium text-foreground">{journalName}</span>.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-3 py-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Pages</span>
            <span className="font-medium">{pageCount}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Trim size</span>
            <span className="font-medium">{trimSize.label}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Dimensions</span>
            <span className="font-medium">
              {trimSize.widthInches}&Prime; &times; {trimSize.heightInches}
              &Prime;
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Resolution</span>
            <span className="font-medium">
              {trimSize.widthPx} &times; {trimSize.heightPx} px
            </span>
          </div>
        </div>

        {errorMessage != null && (
          <p className="text-sm text-destructive">{errorMessage}</p>
        )}

        {exportState === "done" && (
          <p className="text-sm text-green-600">PDF downloaded successfully.</p>
        )}

        <DialogFooter showCloseButton>
          <Button onClick={handleExport} disabled={exportState === "loading"}>
            {exportState === "loading" ? "Generating…" : "Export PDF"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
