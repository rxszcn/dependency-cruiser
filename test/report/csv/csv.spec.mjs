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

describe("[I] report/csv reporter", () => {
  it("renders csv", () => {
    const lReturnValue = render(deps);

    deepEqual(normalizeNewline(lReturnValue.output), elementFixture);
    equal(lReturnValue.exitCode, 0);
  });

  it("defaults to a comma delimiter and a header when passed an empty options object", () => {
    const lReturnValue = render(deps, {});

    deepEqual(normalizeNewline(lReturnValue.output), elementFixture);
    equal(lReturnValue.exitCode, 0);
  });

  it("uses the passed delimiter to separate columns", () => {
    const lReturnValue = render(deps, { delimiter: ";" });

    equal(normalizeNewline(lReturnValue.output), elementFixture.replace(/,/g, ";"));
    equal(lReturnValue.exitCode, 0);
  });

  it("omits the header row when showHeader is false", () => {
    const lReturnValue = render(deps, { showHeader: false });
    const lWithoutHeader = elementFixture.slice(elementFixture.indexOf("\n") + 1);

    equal(normalizeNewline(lReturnValue.output), lWithoutHeader);
    equal(lReturnValue.exitCode, 0);
  });

  it("honours delimiter and showHeader at the same time", () => {
    const lReturnValue = render(deps, { delimiter: ";", showHeader: false });
    const lExpected = elementFixture
      .slice(elementFixture.indexOf("\n") + 1)
      .replace(/,/g, ";");

    equal(normalizeNewline(lReturnValue.output), lExpected);
    equal(lReturnValue.exitCode, 0);
  });
});
