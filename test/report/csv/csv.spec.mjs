import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { deepEqual, equal } from "node:assert/strict";
import normalizeNewline from "normalize-newline";
import deps from "./__mocks__/cjs-no-dependency-valid.mjs";
import render from "#report/csv.mjs";

const elementFixture = normalizeNewline(
  readFileSync(
    fileURLToPath(
      new URL("__mocks__/cjs-no-dependency-valid.csv", import.meta.url),
    ),
    "utf8",
  ),
);

const semicolonFixture = normalizeNewline(
  readFileSync(
    fileURLToPath(
      new URL(
        "__mocks__/cjs-no-dependency-valid-semicolon.csv",
        import.meta.url,
      ),
    ),
    "utf8",
  ),
);

const noHeaderFixture = normalizeNewline(
  readFileSync(
    fileURLToPath(
      new URL(
        "__mocks__/cjs-no-dependency-valid-no-header.csv",
        import.meta.url,
      ),
    ),
    "utf8",
  ),
);

describe("[I] report/csv reporter", () => {
  it("renders csv", () => {
    const lReturnValue = render(deps);

    deepEqual(normalizeNewline(lReturnValue.output), elementFixture);
    equal(lReturnValue.exitCode, 0);
  });

  it("renders csv with no options (backwards compatible)", () => {
    const lReturnValue = render(deps, {});

    deepEqual(normalizeNewline(lReturnValue.output), elementFixture);
    equal(lReturnValue.exitCode, 0);
  });

  it("renders csv with semicolon separator", () => {
    const lReturnValue = render(deps, { separator: ";" });

    deepEqual(normalizeNewline(lReturnValue.output), semicolonFixture);
    equal(lReturnValue.exitCode, 0);
  });

  it("renders csv without header row", () => {
    const lReturnValue = render(deps, { includeHeader: false });

    deepEqual(normalizeNewline(lReturnValue.output), noHeaderFixture);
    equal(lReturnValue.exitCode, 0);
  });
});
