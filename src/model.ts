export type LandmarkId = "A" | "B" | "C" | "D";

export interface Landmark {
  id: LandmarkId;
  measure: number;
}

export interface RepeatSegment {
  id: string;
  after: LandmarkId;
  bars: number;
}

export interface StructuralEdition {
  id: string;
  source: string;
  workId: string;
  movementId: string;
  measureCount: number;
  landmarks: Landmark[];
  repeats: RepeatSegment[];
  cuts: string[];
  transposition: string;
}

export interface EnsemblePart {
  id: string;
  name: string;
  currentEdition: StructuralEdition;
  referenceEdition: StructuralEdition;
}

export interface WorkManifest {
  id: string;
  title: string;
  movement: string;
  parts: EnsemblePart[];
}

export interface ComparisonResult {
  status: "aligned" | "mismatch";
  partId: string | null;
  firstDivergence: LandmarkId | null;
  missingSegment: RepeatSegment | null;
  offsetBars: number;
  currentEdition: string | null;
  referenceEdition: string | null;
  explanation: string;
}

const landmarks: Landmark[] = [
  { id: "A", measure: 1 },
  { id: "B", measure: 17 },
  { id: "C", measure: 33 },
  { id: "D", measure: 49 },
];

const sharedFields = {
  source: "City Archive",
  workId: "northline-suite",
  movementId: "ii-crossing",
  landmarks,
  cuts: [] as string[],
};

function referenceEdition(transposition: string): StructuralEdition {
  return {
    ...sharedFields,
    id: "2001-R",
    measureCount: 56,
    repeats: [{ id: "repeat-c-8", after: "C", bars: 8 }],
    transposition,
  };
}

function alignedPart(id: string, name: string, transposition: string): EnsemblePart {
  const edition = referenceEdition(transposition);
  return {
    id,
    name,
    currentEdition: { ...edition },
    referenceEdition: { ...edition },
  };
}

export function createManifest(): WorkManifest {
  const hornReference = referenceEdition("F");
  const hornCurrent: StructuralEdition = {
    ...sharedFields,
    id: "1987-F",
    measureCount: 48,
    repeats: [],
    transposition: "F",
  };

  return {
    id: "northline-suite-ii",
    title: "Northline Suite",
    movement: "II — Crossing",
    parts: [
      alignedPart("violin-1", "Violin I", "C"),
      alignedPart("violin-2", "Violin II", "C"),
      alignedPart("viola", "Viola", "C"),
      alignedPart("cello", "Cello", "C"),
      {
        id: "horn-f",
        name: "Horn in F",
        currentEdition: hornCurrent,
        referenceEdition: hornReference,
      },
    ],
  };
}

export function replaceHornEdition(manifest: WorkManifest): WorkManifest {
  return {
    ...manifest,
    parts: manifest.parts.map((part) =>
      part.id === "horn-f"
        ? { ...part, currentEdition: { ...part.referenceEdition } }
        : part,
    ),
  };
}
