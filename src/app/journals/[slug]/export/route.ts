import { type NextRequest, NextResponse } from "next/server";
import puppeteer from "puppeteer";
import { getJournalBySlug } from "@/actions/journal-actions";
import { TRIM_SIZES } from "@/config/trim-sizes";
import type { TrimSizeId } from "@/lib/types";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const result = await getJournalBySlug(slug);

  if (!result.ok) {
    return NextResponse.json({ error: "Journal not found" }, { status: 404 });
  }

  const { journal } = result;
  const trimSize = TRIM_SIZES[journal.trimSize as TrimSizeId];

  const browser = await puppeteer.launch({ headless: true });

  try {
    const page = await browser.newPage();

    await page.setViewport({
      width: trimSize.widthPx,
      height: trimSize.heightPx,
      deviceScaleFactor: 3.125,
    });

    const port = process.env.PORT ?? "3000";
    const baseUrl = `http://localhost:${port}`;

    await page.goto(`${baseUrl}/journals/${slug}/print-canvas`, {
      waitUntil: "networkidle0",
      timeout: 120000,
    });

    await page.waitForSelector("[data-print-canvas]", { timeout: 30000 });
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Wait for fonts to fully load before generating PDF
    await page.evaluate(() => document.fonts.ready);

    const pdf = await page.pdf({
      width: `${trimSize.widthInches}in`,
      height: `${trimSize.heightInches}in`,
      printBackground: true,
      margin: { top: 0, right: 0, bottom: 0, left: 0 },
    });

    const filename = `${journal.name.replace(/[^a-zA-Z0-9]/g, "-")}.pdf`;

    return new NextResponse(Buffer.from(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } finally {
    await browser.close();
  }
}
