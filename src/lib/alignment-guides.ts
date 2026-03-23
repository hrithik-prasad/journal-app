export interface GuideLine {
  orientation: "horizontal" | "vertical";
  position: number;
}

export interface ElementBounds {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface GuideResult {
  guides: GuideLine[];
  snappedX: number | null;
  snappedY: number | null;
}

// Returns the key snap points for a bounds rect
function snapPoints(b: ElementBounds) {
  return {
    left: b.x,
    centerX: b.x + b.width / 2,
    right: b.x + b.width,
    top: b.y,
    centerY: b.y + b.height / 2,
    bottom: b.y + b.height,
  };
}

export function computeGuides(
  dragging: ElementBounds,
  others: ElementBounds[],
  pageWidth: number,
  pageHeight: number,
  margin: number,
  threshold = 5,
): GuideResult {
  const guides: GuideLine[] = [];
  let snappedX: number | null = null;
  let snappedY: number | null = null;

  const d = snapPoints(dragging);

  // Vertical guide targets (x positions) with corresponding snapped dragging.x
  const verticalTargets: Array<{ pos: number; snapX: number }> = [];
  // Horizontal guide targets (y positions) with corresponding snapped dragging.y
  const horizontalTargets: Array<{ pos: number; snapY: number }> = [];

  // Page reference lines
  // Centers
  verticalTargets.push(
    { pos: pageWidth / 2, snapX: pageWidth / 2 - dragging.width / 2 },
    { pos: pageWidth / 2, snapX: pageWidth / 2 - dragging.width },
    { pos: pageWidth / 2, snapX: pageWidth / 2 },
  );
  horizontalTargets.push(
    { pos: pageHeight / 2, snapY: pageHeight / 2 - dragging.height / 2 },
    { pos: pageHeight / 2, snapY: pageHeight / 2 - dragging.height },
    { pos: pageHeight / 2, snapY: pageHeight / 2 },
  );
  // Margins
  verticalTargets.push(
    { pos: margin, snapX: margin },
    { pos: margin, snapX: margin - dragging.width },
    { pos: pageWidth - margin, snapX: pageWidth - margin },
    { pos: pageWidth - margin, snapX: pageWidth - margin - dragging.width },
  );
  horizontalTargets.push(
    { pos: margin, snapY: margin },
    { pos: margin, snapY: margin - dragging.height },
    { pos: pageHeight - margin, snapY: pageHeight - margin },
    {
      pos: pageHeight - margin,
      snapY: pageHeight - margin - dragging.height,
    },
  );

  // Other elements
  for (const other of others) {
    if (other.id === dragging.id) continue;
    const o = snapPoints(other);
    // left/right/centerX of other
    for (const oX of [o.left, o.right, o.centerX]) {
      // align dragging.left, dragging.right, dragging.centerX to oX
      verticalTargets.push(
        { pos: oX, snapX: oX },
        { pos: oX, snapX: oX - dragging.width },
        { pos: oX, snapX: oX - dragging.width / 2 },
      );
    }
    // top/bottom/centerY of other
    for (const oY of [o.top, o.bottom, o.centerY]) {
      horizontalTargets.push(
        { pos: oY, snapY: oY },
        { pos: oY, snapY: oY - dragging.height },
        { pos: oY, snapY: oY - dragging.height / 2 },
      );
    }
  }

  // Check vertical targets against dragging's key X positions
  const draggingXPoints = [d.left, d.right, d.centerX];
  for (const { pos, snapX } of verticalTargets) {
    const candidate = snapX;
    const newLeft = candidate;
    const newCenterX = candidate + dragging.width / 2;
    const newRight = candidate + dragging.width;
    const matches = [newLeft, newCenterX, newRight].some(
      (p) => Math.abs(p - pos) < threshold,
    );
    const draggingClose = draggingXPoints.some(
      (p) => Math.abs(p - pos) < threshold,
    );
    if (matches && draggingClose) {
      if (snappedX === null) snappedX = candidate;
      guides.push({ orientation: "vertical", position: pos });
    }
  }

  // Check horizontal targets against dragging's key Y positions
  const draggingYPoints = [d.top, d.bottom, d.centerY];
  for (const { pos, snapY } of horizontalTargets) {
    const candidate = snapY;
    const newTop = candidate;
    const newCenterY = candidate + dragging.height / 2;
    const newBottom = candidate + dragging.height;
    const matches = [newTop, newCenterY, newBottom].some(
      (p) => Math.abs(p - pos) < threshold,
    );
    const draggingClose = draggingYPoints.some(
      (p) => Math.abs(p - pos) < threshold,
    );
    if (matches && draggingClose) {
      if (snappedY === null) snappedY = candidate;
      guides.push({ orientation: "horizontal", position: pos });
    }
  }

  // Deduplicate guides by orientation+position
  const seen = new Set<string>();
  const deduped = guides.filter((g) => {
    const key = `${g.orientation}:${g.position}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return { guides: deduped, snappedX, snappedY };
}
