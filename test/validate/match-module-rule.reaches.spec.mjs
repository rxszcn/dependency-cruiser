import { equal } from "node:assert/strict";
import { matchesReachesRule } from "#validate/match-module-rule-helpers.mjs";

const EMPTY_RULE = { from: {}, to: {} };
const ANY_REACHABLE = {
  name: "no-unreachable",
  from: {},
  to: { reachable: true },
};
const ANY_REACHES_IN_ALLOWED = {
  name: "not-in-allowed",
  from: {},
  to: { reachable: true },
};

describe("[I] validate/match-module-rule - reaches", () => {
  it("rule without reachable attribute doesn't match modules with a reaches (implicit)", () => {
    equal(matchesReachesRule(EMPTY_RULE, {}), false);
  });
  it("rule without reachable attribute doesn't match modules with a reaches (explicit)", () => {
    equal(
      matchesReachesRule(EMPTY_RULE, {
        reaches: [
          {
            modules: [{ source: "src/hoppetee.js" }],
            asDefinedInRule: "no-unreachable",
          },
        ],
      }),
      false,
    );
  });
  it("rule without reachable attribute matches modules with a reaches (explicit)", () => {
    equal(
      matchesReachesRule(ANY_REACHABLE, {
        reaches: [
          {
            modules: [{ source: "src/hoppetee.js" }],
            asDefinedInRule: "no-unreachable",
          },
        ],
      }),
      true,
    );
  });
  it("rule without reachable attribute matches modules with a reaches (explicit, nameless rule)", () => {
    equal(
      matchesReachesRule(ANY_REACHES_IN_ALLOWED, {
        reaches: [
          {
            modules: [{ source: "src/hoppetee.js" }],
            asDefinedInRule: "not-in-allowed",
          },
        ],
      }),
      true,
    );
  });

  describe("capture group substitution in to.path", () => {
    const RULE_WITH_CAPTURE_GROUP = {
      name: "required-counterpart",
      from: { path: "^src/(.+)/" },
      to: { reachable: true, path: "^test/$1/" },
    };
    const RULE_WITH_CAPTURE_GROUP_AND_PATH_NOT = {
      name: "required-counterpart-not",
      from: { path: "^src/(.+)/" },
      to: { reachable: true, pathNot: "^test/$1/" },
    };

    it("replaces $1 in to.path with capture group from from.path", () => {
      equal(
        matchesReachesRule(RULE_WITH_CAPTURE_GROUP, {
          source: "src/components/button.ts",
          reaches: [
            {
              asDefinedInRule: "required-counterpart",
              modules: [{ source: "test/components/button.spec.ts" }],
            },
          ],
        }),
        true,
      );
    });
    it("$1 in to.path does not match when captured group differs", () => {
      equal(
        matchesReachesRule(RULE_WITH_CAPTURE_GROUP, {
          source: "src/components/button.ts",
          reaches: [
            {
              asDefinedInRule: "required-counterpart",
              modules: [{ source: "test/utils/button.spec.ts" }],
            },
          ],
        }),
        false,
      );
    });
    it("replaces $1 in to.pathNot with capture group from from.path", () => {
      equal(
        matchesReachesRule(RULE_WITH_CAPTURE_GROUP_AND_PATH_NOT, {
          source: "src/components/button.ts",
          reaches: [
            {
              asDefinedInRule: "required-counterpart-not",
              modules: [{ source: "test/components/button.spec.ts" }],
            },
          ],
        }),
        false,
      );
    });
    it("to.pathNot with capture group does not match when target path differs from captured group", () => {
      equal(
        matchesReachesRule(RULE_WITH_CAPTURE_GROUP_AND_PATH_NOT, {
          source: "src/components/button.ts",
          reaches: [
            {
              asDefinedInRule: "required-counterpart-not",
              modules: [{ source: "test/utils/button.spec.ts" }],
            },
          ],
        }),
        true,
      );
    });
    it("handles multiple capture groups ($1 and $2)", () => {
      const RULE_WITH_TWO_GROUPS = {
        name: "multi-group",
        from: { path: "^src/(.+)/(.+)\\.ts$" },
        to: { reachable: true, path: "^test/$1/$2\\.spec\\.ts$" },
      };
      equal(
        matchesReachesRule(RULE_WITH_TWO_GROUPS, {
          source: "src/components/button.ts",
          reaches: [
            {
              asDefinedInRule: "multi-group",
              modules: [{ source: "test/components/button.spec.ts" }],
            },
          ],
        }),
        true,
      );
    });
    it("works without capture groups (no regression)", () => {
      const RULE_WITHOUT_GROUPS = {
        name: "no-groups",
        from: { path: "^src/" },
        to: { reachable: true, path: "^test/" },
      };
      equal(
        matchesReachesRule(RULE_WITHOUT_GROUPS, {
          source: "src/something.ts",
          reaches: [
            {
              asDefinedInRule: "no-groups",
              modules: [{ source: "test/something.spec.ts" }],
            },
          ],
        }),
        true,
      );
    });
  });
});
