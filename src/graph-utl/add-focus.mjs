import IndexedModuleGraph from "./indexed-module-graph.mjs";
import { moduleMatchesFilter } from "./match-facade.mjs";

function getFocusModules(pModules, pFilter) {
  return pModules.filter((pModule) => moduleMatchesFilter(pModule, pFilter));
}

function tag(pNodeNamesSet) {
  return (pModule) => ({
    ...pModule,
    matchesFocus: pNodeNamesSet.has(pModule.source ?? pModule.name),
  });
}

function scrub(pNodeNamesSet) {
  return (pModule) => ({
    ...pModule,
    dependencies: pModule.dependencies.filter((pDependency) =>
      pNodeNamesSet.has(pDependency.resolved ?? pDependency.name),
    ),
  });
}

/**
 *
 * @param {import("../../types/dependency-cruiser.js").IModule[]} pModules
 * @param {import("../../types/strict-filter-types.js").IStrictFocusType} pFilter
 * @param {string} pSourceAttribute - the attribute identifying a node ("source"
 *                  for modules, "name" for folders)
 * @returns
 */
export default function addFocus(pModules, pFilter, pSourceAttribute = "source") {
  if (pFilter?.path) {
    const lDepth = typeof pFilter.depth === "undefined" ? 1 : pFilter.depth;
    const lFocusedModuleNames = getFocusModules(pModules, pFilter).map(
      (pModule) => pModule.source ?? pModule.name,
    );
    let lReachableModuleNamesArray = [];
    let lIndexedModules = new IndexedModuleGraph(pModules, pSourceAttribute);

    for (const lFocusedModule of lFocusedModuleNames) {
      lReachableModuleNamesArray = lReachableModuleNamesArray
        .concat(
          lIndexedModules.findTransitiveDependents(lFocusedModule, lDepth),
        )
        .concat(
          lIndexedModules.findTransitiveDependencies(lFocusedModule, lDepth),
        );
    }

    const lFocusedModuleNamesSet = new Set(lFocusedModuleNames);
    const lReachableModuleNamesSet = new Set(lReachableModuleNamesArray);

    return pModules
      .filter((pModule) =>
        lReachableModuleNamesSet.has(pModule.source ?? pModule.name),
      )
      .map(scrub(lReachableModuleNamesSet))
      .map(tag(lFocusedModuleNamesSet));
  }
  return pModules;
}
