"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { createJournal } from "@/actions/journal-actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { COLLECTIONS } from "@/config/collections";
import { PRESETS } from "@/config/presets";
import { TRIM_SIZES } from "@/config/trim-sizes";
import type { CollectionId, TrimSizeId } from "@/lib/types";

type Mode = "template" | "blank";
type Step = "mode" | "preset" | "details" | "trim" | "collection";

export default function NewJournalPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("mode");
  const [mode, setMode] = useState<Mode>("template");
  const [presetId, setPresetId] = useState("");
  const [name, setName] = useState("");
  const [trimSize, setTrimSize] = useState<TrimSizeId>("standard");
  const [collectionId, setCollectionId] =
    useState<CollectionId>("botanical-noir");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    setSubmitting(true);
    const result = await createJournal({
      name,
      presetId: mode === "blank" ? undefined : presetId,
      collectionId,
      trimSize,
    });

    if (result.ok) {
      toast.success("Journal created!");
      router.push(`/journals/${result.slug}/canvas`);
    } else {
      toast.error(result.error);
      setSubmitting(false);
    }
  }

  function handleModeNext() {
    if (mode === "blank") {
      setStep("details");
    } else {
      setStep("preset");
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-8">
      <div className="w-full max-w-2xl">
        <h1 className="font-journal-display text-3xl font-bold text-foreground mb-8 text-center">
          Create a New Journal
        </h1>

        {step === "mode" && (
          <div className="space-y-4">
            <h2 className="font-journal-section text-lg font-semibold text-foreground">
              How would you like to start?
            </h2>
            <div className="grid gap-4">
              <Card
                className={`cursor-pointer transition-all ${
                  mode === "template"
                    ? "ring-2 ring-primary"
                    : "hover:shadow-md"
                }`}
                onClick={() => setMode("template")}
              >
                <CardHeader className="pb-2">
                  <CardTitle className="font-journal-display text-lg">
                    Start from template
                  </CardTitle>
                  <CardDescription>
                    Choose a preset layout (gratitude, planner, reflection) and
                    get started immediately with pre-built pages.
                  </CardDescription>
                </CardHeader>
              </Card>
              <Card
                className={`cursor-pointer transition-all ${
                  mode === "blank" ? "ring-2 ring-primary" : "hover:shadow-md"
                }`}
                onClick={() => setMode("blank")}
              >
                <CardHeader className="pb-2">
                  <CardTitle className="font-journal-display text-lg">
                    Start blank
                  </CardTitle>
                  <CardDescription>
                    Begin with an empty canvas and build your journal from
                    scratch.
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
            <div className="flex justify-end pt-4">
              <Button onClick={handleModeNext}>Next</Button>
            </div>
          </div>
        )}

        {step === "preset" && (
          <div className="space-y-4">
            <h2 className="font-journal-section text-lg font-semibold text-foreground">
              Choose a Preset
            </h2>
            <div className="grid gap-4">
              {PRESETS.map((preset) => (
                <Card
                  key={preset.id}
                  className={`cursor-pointer transition-all ${
                    presetId === preset.id
                      ? "ring-2 ring-primary"
                      : "hover:shadow-md"
                  }`}
                  onClick={() => {
                    setPresetId(preset.id);
                    setName(preset.name);
                  }}
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="font-journal-display text-lg">
                      {preset.name}
                    </CardTitle>
                    <CardDescription>{preset.description}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={() => setStep("mode")}>
                Back
              </Button>
              <Button onClick={() => setStep("details")} disabled={!presetId}>
                Next
              </Button>
            </div>
          </div>
        )}

        {step === "details" && (
          <div className="space-y-4">
            <h2 className="font-journal-section text-lg font-semibold text-foreground">
              Name Your Journal
            </h2>
            <div className="space-y-2">
              <Label htmlFor="name">Journal Name</Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="My Gratitude Journal"
                maxLength={100}
              />
            </div>
            <div className="flex justify-between pt-4">
              <Button
                variant="outline"
                onClick={() => setStep(mode === "blank" ? "mode" : "preset")}
              >
                Back
              </Button>
              <Button onClick={() => setStep("trim")} disabled={!name.trim()}>
                Next
              </Button>
            </div>
          </div>
        )}

        {step === "trim" && (
          <div className="space-y-4">
            <h2 className="font-journal-section text-lg font-semibold text-foreground">
              Choose Trim Size
            </h2>
            <RadioGroup
              value={trimSize}
              onValueChange={(v) => setTrimSize(v as TrimSizeId)}
            >
              {Object.values(TRIM_SIZES).map((size) => (
                <div key={size.id} className="flex items-center gap-3">
                  <RadioGroupItem value={size.id} id={size.id} />
                  <Label htmlFor={size.id} className="cursor-pointer">
                    <span className="font-medium">{size.label}</span>
                    <span className="text-sm text-muted-foreground ml-2">
                      ({size.widthInches}&quot; x {size.heightInches}&quot;)
                    </span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={() => setStep("details")}>
                Back
              </Button>
              <Button onClick={() => setStep("collection")}>Next</Button>
            </div>
          </div>
        )}

        {step === "collection" && (
          <div className="space-y-4">
            <h2 className="font-journal-section text-lg font-semibold text-foreground">
              Choose Color Collection
            </h2>
            <RadioGroup
              value={collectionId}
              onValueChange={(v) => setCollectionId(v as CollectionId)}
            >
              {Object.values(COLLECTIONS).map((col) => (
                <div key={col.id} className="flex items-center gap-3">
                  <RadioGroupItem value={col.id} id={col.id} />
                  <Label htmlFor={col.id} className="cursor-pointer">
                    <span className="font-medium">{col.name}</span>
                    <span className="text-sm text-muted-foreground ml-2">
                      {col.description}
                    </span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={() => setStep("trim")}>
                Back
              </Button>
              <Button onClick={handleSubmit} disabled={submitting}>
                {submitting ? "Creating..." : "Create Journal"}
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
