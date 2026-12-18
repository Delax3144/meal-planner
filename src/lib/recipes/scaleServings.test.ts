import { describe, expect, it } from "vitest";
import { getServingOptions, scaleQuantity } from "./scaleServings";

describe("getServingOptions", () => {
  it("добавляет порции оригинала и не повторяет их", () => {
    expect(getServingOptions(4)).toEqual([2, 4, 6]);
    expect(getServingOptions(8)).toEqual([2, 4, 6, 8]);
  });
});

describe("scaleQuantity", () => {
  it("пересчитывает граммы пропорционально порциям", () => {
    expect(scaleQuantity(500, "G", 4, 2)).toBe(250);
    expect(scaleQuantity(1000, "ML", 6, 4)).toBe(667);
    expect(scaleQuantity(1, "G", 4, 2)).toBe(0.5);
  });

  it("штуки округляет до половинок, но не до нуля", () => {
    expect(scaleQuantity(1, "PCS", 4, 2)).toBe(0.5);
    expect(scaleQuantity(1, "PCS", 6, 4)).toBe(0.5);
    expect(scaleQuantity(1, "PCS", 6, 2)).toBe(0.5);
    expect(scaleQuantity(5, "PCS", 4, 6)).toBe(7.5);
  });

  it("порции оригинала не меняет", () => {
    expect(scaleQuantity(0.8, "G", 4, 4)).toBe(0.8);
    expect(scaleQuantity(1.25, "PCS", 4, 4)).toBe(1.25);
  });
});
