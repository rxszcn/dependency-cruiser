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
const REACHES_WITH_GROUP = {
  name: "with-group",
  from: { path: "^src/([^/]+)/" },
  to: { reachable: true, path: "^src/$1/" },
};
const REACHES_WITH_GROUP_PATH_NOT = {
  name: "with-group-path-not",
  from: { path: "^src/([^/]+)/" },
  to: { reachable: true, pathNot: "^src/$1/" },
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
  it("substitutes capture groups from the rule's from.path into to.path before matching", () => {
    equal(
      matchesReachesRule(REACHES_WITH_GROUP, {
        source: "src/foo/index.js",
        reaches: [
          {
            modules: [{ source: "src/foo/bar.js" }],
            asDefinedInRule: "with-group",
          },
        ],
      }),
      true,
    );
  });
  it("does not match when the reached module falls outside the captured group in to.path", () => {
    equal(
      matchesReachesRule(REACHES_WITH_GROUP, {
        source: "src/foo/index.js",
        reaches: [
          {
            modules: [{ source: "src/qux/bar.js" }],
            asDefinedInRule: "with-group",
          },
        ],
      }),
      false,
    );
  });
  it("substitutes capture groups into to.pathNot before matching", () => {
    equal(
      matchesReachesRule(REACHES_WITH_GROUP_PATH_NOT, {
        source: "src/foo/index.js",
        reaches: [
          {
            modules: [{ source: "src/foo/bar.js" }],
            asDefinedInRule: "with-group-path-not",
          },
        ],
      }),
      false,
    );
  });
});
