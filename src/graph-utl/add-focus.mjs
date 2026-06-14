import IndexedModuleGraph from "./indexed-module-graph.mjs";
import { moduleMatchesFilter, folderMatchesFilter } from "./match-facade.mjs";

function getFocusModules(pModules, pFilter) {
  return pModules.filter((pModule) => moduleMatchesFilter(pModule, pFilter));
}

function getFocusFolders(pFolders, pFilter) {
  return pFolders.filter((pFolder) => folderMatchesFilter(pFolder, pFilter));
}

function tag(pModuleNamesSet) {
  return (pModule) => ({
    ...pModule,
    matchesFocus: pModuleNamesSet.has(pModule.source),
  });
}

function tagFolder(pFolderNamesSet) {
  return (pFolder) => ({
    ...pFolder,
    matchesFocus: pFolderNamesSet.has(pFolder.name),
  });
}

function scrub(pModuleNamesSet) {
  return (pModule) => ({
    ...pModule,
    dependencies: pModule.dependencies.filter(({ resolved }) =>
      pModuleNamesSet.has(resolved),
    ),
  });
}

function scrubFolder(pFolderNamesSet) {
  return (pFolder) => ({
    ...pFolder,
    dependencies: (pFolder.dependencies || []).filter(({ name }) =>
      pFolderNamesSet.has(name),
    ),
    dependents: (pFolder.dependents || []).filter(({ name }) =>
      pFolderNamesSet.has(name),
    ),
  });
}

/**
 *
 * @param {import("../../types/dependency-cruiser.js").IModule[]} pModules
 * @param {import("../../types/strict-filter-types.js").IStrictFocusType} pFilter
 * @returns
 */
export default function addFocus(pModules, pFilter) {
  if (pFilter?.path) {
    const lDepth = typeof pFilter.depth === "undefined" ? 1 : pFilter.depth;
    const lFocusedModuleNames = getFocusModules(pModules, pFilter).map(
      ({ source }) => source,
    );
    let lReachableModuleNamesArray = [];
    let lIndexedModules = new IndexedModuleGraph(pModules);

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
      .filter(({ source }) => lReachableModuleNamesSet.has(source))
      .map(scrub(lReachableModuleNamesSet))
      .map(tag(lFocusedModuleNamesSet));
  }
  return pModules;
}

/**
 *
 * @param {import("../../types/cruise-result.mjs").IFolder[]} pFolders
 * @param {import("../../types/strict-filter-types.js").IStrictFocusType} pFilter
 * @returns {import("../../types/cruise-result.mjs").IFolder[]}
 */
export function addFocusToFolders(pFolders, pFilter) {
  if (pFilter?.path) {
    const lDepth = typeof pFilter.depth === "undefined" ? 1 : pFilter.depth;
    const lFocusedFolderNames = getFocusFolders(pFolders, pFilter).map(
      ({ name }) => name,
    );
    let lReachableFolderNamesArray = [];
    let lIndexedFolders = new IndexedModuleGraph(pFolders, "name");

    for (const lFocusedFolder of lFocusedFolderNames) {
      lReachableFolderNamesArray = lReachableFolderNamesArray
        .concat(
          lIndexedFolders.findTransitiveDependents(lFocusedFolder, lDepth),
        )
        .concat(
          lIndexedFolders.findTransitiveDependencies(lFocusedFolder, lDepth),
        );
    }

    const lFocusedFolderNamesSet = new Set(lFocusedFolderNames);
    const lReachableFolderNamesSet = new Set(lReachableFolderNamesArray);

    return pFolders
      .filter(({ name }) => lReachableFolderNamesSet.has(name))
      .map(scrubFolder(lReachableFolderNamesSet))
      .map(tagFolder(lFocusedFolderNamesSet));
  }
  return pFolders;
}
