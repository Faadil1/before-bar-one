import type {
  ComparisonResult,
  EnsemblePart,
  LandmarkId,
  RepeatSegment,
  StructuralEdition,
  WorkManifest,
} from "./model";

function sameList<T>(left: T[], right: T[]): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

function findMissingRepeat(
  current: StructuralEdition,
  reference: StructuralEdition,
): RepeatSegment | null {
  return (
    reference.repeats.find(
      (expected) =>
        !current.repeats.some(
          (actual) =>
            actual.id === expected.id &&
            actual.after === expected.after &&
            actual.bars === expected.bars,
        ),
    ) ?? null
  );
}

function firstDivergenceForPart(part: EnsemblePart): LandmarkId | null {
  const { currentEdition: current, referenceEdition: reference } = part;
  const missingRepeat = findMissingRepeat(current, reference);
  if (missingRepeat) return missingRepeat.after;

  const landmarkMismatch = reference.landmarks.find(
    (expected, index) => {
      const actual = current.landmarks[index];
      return !actual || actual.id !== expected.id || actual.measure !== expected.measure;
    },
  );

  return landmarkMismatch?.id ?? null;
}

export function comparePart(part: EnsemblePart): ComparisonResult {
  const current = part.currentEdition;
  const reference = part.referenceEdition;
  const missingRepeat = findMissingRepeat(current, reference);

  const aligned =
    current.workId === reference.workId &&
    current.movementId === reference.movementId &&
    current.measureCount === reference.measureCount &&
    current.transposition === reference.transposition &&
    sameList(current.landmarks, reference.landmarks) &&
    sameList(current.repeats, reference.repeats) &&
    sameList(current.cuts, reference.cuts);

  if (aligned) {
    return {
      status: "aligned",
      partId: part.id,
      firstDivergence: null,
      missingSegment: null,
      offsetBars: 0,
      currentEdition: current.id,
      referenceEdition: reference.id,
      explanation: `${part.name} matches the reference structure.`,
    };
  }

  const offsetBars = current.measureCount - reference.measureCount;

  return {
    status: "mismatch",
    partId: part.id,
    firstDivergence: firstDivergenceForPart(part),
    missingSegment: missingRepeat,
    offsetBars,
    currentEdition: current.id,
    referenceEdition: reference.id,
    explanation: missingRepeat
      ? `${part.name} omits an ${missingRepeat.bars}-bar repeat after ${missingRepeat.after}.`
      : `${part.name} differs from the reference structure.`,
  };
}

export function compareManifest(manifest: WorkManifest): ComparisonResult {
  const mismatch = manifest.parts
    .map(comparePart)
    .find((result) => result.status === "mismatch");

  return (
    mismatch ?? {
      status: "aligned",
      partId: null,
      firstDivergence: null,
      missingSegment: null,
      offsetBars: 0,
      currentEdition: null,
      referenceEdition: null,
      explanation: "All parts match the reference structure.",
    }
  );
}
