import { deepEqual } from "node:assert/strict";
import {
  matchesAncestor,
  matchesToVia,
  matchesToViaOnly,
} from "#validate/matchers.mjs";

function doMagic(pFrom, pTo, pToProperties = {}) {
  return matchesAncestor(
    {
      from: {},
      to: {
        ancestor: true,
      },
    },
    { source: pFrom },
    { resolved: pTo, ...pToProperties },
  );
}

describe("[U] validate/matchers - matchesAncestor", () => {
  it("matches when dependency is in a folder above the sources folder", () => {
    deepEqual(
      doMagic("src/aap/noot/pinda.mjs", "src/aap/chimpansee.mjs"),
      true,
    );
  });

  it("matches when the dependency is further above the root folder", () => {
    deepEqual(doMagic("src/brs/thing.mjs", "../../outside.mjs"), true);
  });

  it("matches when the module is in the root, dependency is just above the root folder", () => {
    deepEqual(doMagic("intheroot.mjs", "../abovetheroot.mjs"), true);
  });

  it("matches when the dependency is in the root, and the source is not", () => {
    deepEqual(doMagic("src/index.mjs", "intheroot.mjs"), true);
  });

  it("does not match when the dependency is a core module", () => {
    deepEqual(doMagic("src/index.mjs", "fs", { coreModule: true }), false);
  });
  it("does not match when the dependency could not be resolved", () => {
    deepEqual(doMagic("src/index.mjs", "fs", { couldNotResolve: true }), false);
  });

  it("does not match when dependency is in the same folder", () => {
    deepEqual(doMagic("src/aap/chimpansee.ts", "src/aap/oerangutan.ts"), false);
  });

  it("does not match when dependency is in a child folder", () => {
    deepEqual(doMagic("src/aap/chimpansee.ts", "src/aap/noot/pinda.ts"), false);
  });

  it("does not match when the source is in the root folder", () => {
    deepEqual(doMagic("aap.ts", "src/aap/chimpansee.ts"), false);
  });

  it("does not match when the dependency is in a sibling folder", () => {
    deepEqual(
      doMagic(
        "src/aap/longfilenamebutreally-chimpansee.ts",
        "src/noot/chimpansee.ts",
      ),
      false,
    );
  });

  it("does not match when the dependency is in a different tree", () => {
    deepEqual(
      doMagic("src/aap/chimpansee.ts", "node_modules/slodash/index.js"),
      false,
    );
  });

  it("does not match when the dependency is in different tree, even though the dependency's path _seems_ to be a sub-path", () => {
    deepEqual(
      doMagic(
        "src/report/dot-webpage/dot-module.mjs",
        "src/report/dot/dot-module.mjs",
      ),
      false,
    );
  });
});

describe("[U] validate/matchers - matchesToVia with path and pathNot", () => {
  const lRule = {
    from: {},
    to: {
      via: {
        path: "^src/shared",
        pathNot: "^src/shared/legacy",
      },
    },
  };

  it("returns true when some via node matches path and not all via nodes match pathNot", () => {
    deepEqual(
      matchesToVia(
        lRule,
        {
          cycle: [{ name: "src/shared/a" }, { name: "src/other/b" }],
        },
        [],
      ),
      true,
    );
  });

  it("returns false when all via nodes match pathNot even though some match path", () => {
    deepEqual(
      matchesToVia(
        lRule,
        {
          cycle: [
            { name: "src/shared/legacy/a" },
            { name: "src/shared/legacy/b" },
          ],
        },
        [],
      ),
      false,
    );
  });

  it("returns false when no via node matches path even though pathNot is satisfied", () => {
    deepEqual(
      matchesToVia(
        lRule,
        {
          cycle: [{ name: "src/other/a" }, { name: "src/other/b" }],
        },
        [],
      ),
      false,
    );
  });

  it("returns true when cycle has a mix: some match path, at least one does not match pathNot", () => {
    deepEqual(
      matchesToVia(
        lRule,
        {
          cycle: [
            { name: "src/shared/utils" },
            { name: "src/shared/legacy/old" },
            { name: "src/helpers" },
          ],
        },
        [],
      ),
      true,
    );
  });
});

describe("[U] validate/matchers - matchesToViaOnly with path and pathNot", () => {
  const lRule = {
    from: {},
    to: {
      viaOnly: {
        path: "^src/shared",
        pathNot: "^src/shared/legacy",
      },
    },
  };

  it("returns true when every via node matches path and no via node matches pathNot", () => {
    deepEqual(
      matchesToViaOnly(
        lRule,
        {
          cycle: [{ name: "src/shared/a" }, { name: "src/shared/b" }],
        },
        [],
      ),
      true,
    );
  });

  it("returns false when every via node matches path but some via node also matches pathNot", () => {
    deepEqual(
      matchesToViaOnly(
        lRule,
        {
          cycle: [{ name: "src/shared/legacy/a" }, { name: "src/shared/b" }],
        },
        [],
      ),
      false,
    );
  });

  it("returns false when no via node matches path even though pathNot is satisfied", () => {
    deepEqual(
      matchesToViaOnly(
        lRule,
        {
          cycle: [{ name: "src/other/a" }],
        },
        [],
      ),
      false,
    );
  });

  it("returns false when all via nodes match both path and pathNot", () => {
    deepEqual(
      matchesToViaOnly(
        lRule,
        {
          cycle: [
            { name: "src/shared/legacy/x" },
            { name: "src/shared/legacy/y" },
          ],
        },
        [],
      ),
      false,
    );
  });
});
