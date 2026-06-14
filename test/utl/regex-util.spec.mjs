import { equal } from "node:assert/strict";
import { replaceGroupPlaceholders } from "#utl/regex-util.mjs";

describe("[U] utl/regex-util", () => {
  it("replaceGroupPlaceholders - leaves re alone if passed empty match result", () => {
    equal(replaceGroupPlaceholders("$1/aap|noot", []), "$1/aap|noot");
  });

  it("replaceGroupPlaceholders - leaves re alone if passed groupless match result", () => {
    equal(replaceGroupPlaceholders("$1/aap|noot", ["houwoei"]), "$1/aap|noot");
  });

  it("replaceGroupPlaceholders - replaces if passed groupless match result and a $0", () => {
    equal(
      replaceGroupPlaceholders("$0/aap|noot", ["houwoei"]),
      "houwoei/aap|noot",
    );
  });

  it("replaceGroupPlaceholders - replaces if passed groupy match result and a $1", () => {
    equal(
      replaceGroupPlaceholders("$1/aap|noot", ["whole/result/part", "part"]),
      "part/aap|noot",
    );
  });

  it("replaceGroupPlaceholders - replaces if passed groupy match result and multiple $1", () => {
    equal(
      replaceGroupPlaceholders("$1|$1/[^/]+/|noot", [
        "whole/result/part",
        "part",
      ]),
      "part|part/[^/]+/|noot",
    );
  });

  it("replaceGroupPlaceholders - replaces if passed groupy match result and multiple groups", () => {
    equal(
      replaceGroupPlaceholders("$1|$2", ["start/thing/part", "start", "part"]),
      "start|part",
    );
  });

  it("replaceGroupPlaceholders - correctly replaces double-digit group placeholders ($10, $11, $12)", () => {
    const lExtractedGroups = [
      "full-match",
      "g1",
      "g2",
      "g3",
      "g4",
      "g5",
      "g6",
      "g7",
      "g8",
      "g9",
      "g10",
      "g11",
      "g12",
    ];
    equal(
      replaceGroupPlaceholders("$1/$2/$9/$10/$11/$12", lExtractedGroups),
      "g1/g2/g9/g10/g11/g12",
    );
  });

  it("replaceGroupPlaceholders - does not mangle $10 when $1 is also present", () => {
    const lExtractedGroups = [
      "full-match",
      "first",
      "g2",
      "g3",
      "g4",
      "g5",
      "g6",
      "g7",
      "g8",
      "g9",
      "tenth",
    ];
    equal(replaceGroupPlaceholders("$1-$10", lExtractedGroups), "first-tenth");
  });
});
