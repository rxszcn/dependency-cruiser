import { deepEqual } from "node:assert/strict";
import reportModules from "./__mocks__/report-modules.mjs";
import reportIndexModule from "./__fixtures__/reaches/report-index-module.mjs";
import multiModuleRegexResult from "./__fixtures__/reaches/multi-module-regex-result.mjs";
import highlightResult from "./__fixtures__/highlight/highlight-result.mjs";
import { applyFilters } from "#graph-utl/filter-bank.mjs";

const MODULES = [
  {
    source: "included/index.js",
    dependencies: [
      { resolved: "also-included/index.js" },
      { resolved: "included/hoepla.js" },
      { resolved: "excluded/index.js" },
      { resolved: "do-not-follow/index.js" },
    ],
  },
  {
    source: "also-included/index.js",
    dependencies: [
      { resolved: "also-included/one-step-down.js" },
      { resolved: "included/one-step-down-too.js" },
      { resolved: "do-not-follow/index.js" },
    ],
  },
  {
    source: "also-included/one-step-down.js",
    dependencies: [],
  },
  {
    source: "also-included/one-step-down-too.js",
    dependencies: [],
  },
  {
    source: "included/hoepla.js",
    dependencies: [],
  },
  {
    source: "excluded/hoepla.js",
    dependencies: [],
  },
  {
    source: "excluded/moov-it/hoepla.js",
    dependencies: [],
  },
  {
    source: "do-not-follow/index.js",
    dependencies: [{ resolved: "do-not-follow/one-step-down.js" }],
  },
  {
    source: "do-not-follow/one-step-down.js",
    dependencies: [],
  },
];

describe("[U] graph-utl/filter-bank - null's, naughts, and zeros", () => {
  it("returns the input when no filter passed ", () => {
    deepEqual(applyFilters(MODULES), MODULES);
  });

  it("returns the input when an empty collection of filters is passed ", () => {
    deepEqual(applyFilters(MODULES, {}), MODULES);
  });

  it("returns the input when empty filters are passed (exclude)", () => {
    deepEqual(
      applyFilters(MODULES, {
        exclude: {},
      }),
      MODULES,
    );
  });
  it("returns the input when empty filters are passed (includeOnly)", () => {
    deepEqual(
      applyFilters(MODULES, {
        includeOnly: {},
      }),
      MODULES,
    );
  });
  it("returns the input when empty filters are passed (focus)", () => {
    deepEqual(
      applyFilters(MODULES, {
        focus: {},
      }),
      MODULES,
    );
  });
});

describe("[U] graph-utl/filter-bank - exclude, includeOnly, reaches, highlight", () => {
  it("returns the input without excluded modules when exclude is passed ", () => {
    deepEqual(applyFilters(MODULES, { exclude: { path: "^excluded" } }), [
      {
        source: "included/index.js",
        dependencies: [
          { resolved: "also-included/index.js" },
          { resolved: "included/hoepla.js" },
          { resolved: "do-not-follow/index.js" },
        ],
      },
      {
        source: "also-included/index.js",
        dependencies: [
          { resolved: "also-included/one-step-down.js" },
          { resolved: "included/one-step-down-too.js" },
          { resolved: "do-not-follow/index.js" },
        ],
      },
      {
        source: "also-included/one-step-down.js",
        dependencies: [],
      },
      {
        source: "also-included/one-step-down-too.js",
        dependencies: [],
      },
      {
        source: "included/hoepla.js",
        dependencies: [],
      },
      {
        source: "do-not-follow/index.js",
        dependencies: [{ resolved: "do-not-follow/one-step-down.js" }],
      },
      {
        source: "do-not-follow/one-step-down.js",
        dependencies: [],
      },
    ]);
  });

  it("returns the input with only the included modules when includeOnly is passed ", () => {
    deepEqual(applyFilters(MODULES, { includeOnly: { path: "included" } }), [
      {
        source: "included/index.js",
        dependencies: [
          { resolved: "also-included/index.js" },
          { resolved: "included/hoepla.js" },
        ],
      },
      {
        source: "also-included/index.js",
        dependencies: [
          { resolved: "also-included/one-step-down.js" },
          { resolved: "included/one-step-down-too.js" },
        ],
      },
      {
        source: "also-included/one-step-down.js",
        dependencies: [],
      },
      {
        source: "also-included/one-step-down-too.js",
        dependencies: [],
      },
      {
        source: "included/hoepla.js",
        dependencies: [],
      },
    ]);
  });

  it("reaches: regex selecting no existing module yields an empty array", () => {
    deepEqual(
      applyFilters(reportModules, {
        reaches: { path: "this-module-does-not-exist" },
      }),
      [],
    );
  });

  it("reaches: regex selecting only a module without any dependents yields just that module", () => {
    deepEqual(
      applyFilters(reportModules, {
        reaches: { path: "src/report/index.js" },
      }),
      reportIndexModule,
    );
  });

  it("reaches: regex selecting a without any dependents yields just that module", () => {
    deepEqual(
      applyFilters(reportModules, {
        reaches: { path: "src/report/(utl/|anon/anonymize-path-element)" },
      }),
      multiModuleRegexResult,
    );
  });
  it("highlight: labels modules with matchesHighlight when they match the highlight", () => {
    deepEqual(
      applyFilters(reportModules, {
        highlight: { path: "src/report/(utl/|anon/anonymize-path-element)" },
      }),
      highlightResult,
    );
  });
});

describe("[U] graph-utl/filter-bank - folders", () => {
  // folders identify themselves with 'name' (not 'source') and reference each
  // other with 'name' (not 'resolved'), and carry their dependents as { name }
  // objects (modules use plain strings). Passing "name" as the source attribute
  // makes all five filters operate on folders.
  //
  //   src/main      -> src/graph-utl, src/report, src/extra
  //   src/report    -> src/graph-utl, src/utl
  //   src/graph-utl -> src/utl
  //   src/utl       -> (none)
  //   src/extra     -> (none)
  const FOLDERS = [
    {
      name: "src/main",
      dependents: [],
      dependencies: [
        { name: "src/graph-utl" },
        { name: "src/report" },
        { name: "src/extra" },
      ],
    },
    {
      name: "src/graph-utl",
      dependents: [{ name: "src/main" }, { name: "src/report" }],
      dependencies: [{ name: "src/utl" }],
    },
    {
      name: "src/report",
      dependents: [{ name: "src/main" }],
      dependencies: [{ name: "src/graph-utl" }, { name: "src/utl" }],
    },
    {
      name: "src/utl",
      dependents: [{ name: "src/graph-utl" }, { name: "src/report" }],
      dependencies: [],
    },
    {
      name: "src/extra",
      dependents: [{ name: "src/main" }],
      dependencies: [],
    },
  ];

  const names = (pFolders) => pFolders.map((pFolder) => pFolder.name).sort();
  const depNames = (pFolders, pName) =>
    pFolders
      .find((pFolder) => pFolder.name === pName)
      .dependencies.map((pDependency) => pDependency.name)
      .sort();
  const flag = (pFolders, pName, pAttribute) =>
    pFolders.find((pFolder) => pFolder.name === pName)[pAttribute];

  it("exclude: drops matching folders and their inbound edges", () => {
    const lResult = applyFilters(
      FOLDERS,
      { exclude: { path: "^src/utl$" } },
      "name",
    );

    deepEqual(names(lResult), [
      "src/extra",
      "src/graph-utl",
      "src/main",
      "src/report",
    ]);
    deepEqual(depNames(lResult, "src/graph-utl"), []);
    deepEqual(depNames(lResult, "src/report"), ["src/graph-utl"]);
  });

  it("includeOnly: keeps matching folders and prunes their deps to matching", () => {
    const lResult = applyFilters(
      FOLDERS,
      { includeOnly: { path: "^src/(graph-utl|report)" } },
      "name",
    );

    deepEqual(names(lResult), ["src/graph-utl", "src/report"]);
    deepEqual(depNames(lResult, "src/graph-utl"), []);
    deepEqual(depNames(lResult, "src/report"), ["src/graph-utl"]);
  });

  it("highlight: tags matching folders with matchesHighlight (keeps all)", () => {
    const lResult = applyFilters(
      FOLDERS,
      { highlight: { path: "^src/utl$" } },
      "name",
    );

    deepEqual(names(lResult), [
      "src/extra",
      "src/graph-utl",
      "src/main",
      "src/report",
      "src/utl",
    ]);
    deepEqual(flag(lResult, "src/utl", "matchesHighlight"), true);
    deepEqual(flag(lResult, "src/main", "matchesHighlight"), false);
  });

  it("focus: keeps the focused folder plus its direct dependents & dependencies", () => {
    const lResult = applyFilters(
      FOLDERS,
      { focus: { path: "^src/graph-utl$" } },
      "name",
    );

    deepEqual(names(lResult), [
      "src/graph-utl",
      "src/main",
      "src/report",
      "src/utl",
    ]);
    deepEqual(flag(lResult, "src/graph-utl", "matchesFocus"), true);
    deepEqual(flag(lResult, "src/main", "matchesFocus"), false);
    // the edge to src/extra (out of focus) is scrubbed
    deepEqual(depNames(lResult, "src/main"), ["src/graph-utl", "src/report"]);
  });

  it("reaches: keeps every folder that transitively depends on the target", () => {
    const lResult = applyFilters(
      FOLDERS,
      { reaches: { path: "^src/utl$" } },
      "name",
    );

    deepEqual(names(lResult), [
      "src/graph-utl",
      "src/main",
      "src/report",
      "src/utl",
    ]);
    deepEqual(flag(lResult, "src/utl", "matchesReaches"), true);
    deepEqual(flag(lResult, "src/graph-utl", "matchesReaches"), false);
    // src/extra does not reach src/utl, so main's edge to it is dropped
    deepEqual(depNames(lResult, "src/main"), ["src/graph-utl", "src/report"]);
  });
});
