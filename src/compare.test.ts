import { describe, expect, it } from "vitest";
import { compareManifest, comparePart } from "./compare";
import { createManifest, replaceHornEdition } from "./model";

describe("structural comparison", () => {
  it("finds the Horn in F mismatch at rehearsal mark C", () => {
    const result = compareManifest(createManifest());

    expect(result).toMatchObject({
      status: "mismatch",
      partId: "horn-f",
      firstDivergence: "C",
      offsetBars: -8,
      currentEdition: "1987-F",
      referenceEdition: "2001-R",
    });
    expect(result.missingSegment).toMatchObject({ after: "C", bars: 8 });
  });

  it("does not flag an aligned section part", () => {
    const violin = createManifest().parts[0];
    expect(comparePart(violin).status).toBe("aligned");
  });

  it("aligns the manifest after replacing the Horn edition", () => {
    const repaired = replaceHornEdition(createManifest());
    expect(compareManifest(repaired)).toMatchObject({
      status: "aligned",
      offsetBars: 0,
    });
  });
});
