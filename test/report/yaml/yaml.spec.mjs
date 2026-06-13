import { deepEqual, equal, match } from "node:assert/strict";
import { parse } from "yaml";
import yaml from "#report/yaml.mjs";

const lCruiseResult = {
  modules: [
    {
      source: "src/main:thing.mjs",
      dependencies: [
        {
          resolved: "src/dep #1.mjs",
          dependencyTypes: ["local"],
          dynamic: false,
          valid: true,
        },
      ],
      dependents: [],
      orphan: false,
      valid: false,
    },
  ],
  summary: {
    error: 0,
    warn: 1,
    info: 0,
    ignore: 0,
    totalCruised: 1,
    totalDependenciesCruised: 1,
    violations: [
      {
        from: "src/a.mjs",
        to: "src/b.mjs",
        rule: { severity: "warn", name: "no-circular" },
      },
    ],
    optionsUsed: {
      outputType: "yaml",
      doNotFollow: { path: "node_modules" },
      exclude: { path: "\\.spec\\.mjs$" },
    },
  },
};

describe("[U] report/yaml", () => {
  it("serializes the cruise result as YAML and returns exit code 0", () => {
    const lResult = yaml(lCruiseResult);

    equal(lResult.exitCode, 0);
    match(lResult.output, /\n$/);
  });

  it("round-trips: parsing the output yields the original cruise result", () => {
    const lResult = yaml(lCruiseResult);

    deepEqual(parse(lResult.output), lCruiseResult);
  });

  it("safely escapes strings with YAML-significant characters", () => {
    const lResult = yaml({ note: "value: with #hash, and: a colon" });

    deepEqual(parse(lResult.output).note, "value: with #hash, and: a colon");
  });

  it("keeps long strings on a single line (lineWidth 0, no folding)", () => {
    const lFolderRepeatCount = 20;
    const lLongPath = `src/${"very-long-folder-name/".repeat(lFolderRepeatCount)}module.mjs`;

    const lResult = yaml({ source: lLongPath });

    equal(lResult.output.includes(lLongPath), true);
    deepEqual(parse(lResult.output).source, lLongPath);
  });
});
