import addFocus, { addFocusToFolders } from "./add-focus.mjs";
import IndexedModuleGraph from "./indexed-module-graph.mjs";
import {
  moduleMatchesFilter,
  dependencyMatchesFilter,
  folderMatchesFilter,
  folderDependencyMatchesFilter,
} from "./match-facade.mjs";

/**
 * @import { IModule } from "../../types/cruise-result.mjs";
 * @import { IFolder } from "../../types/cruise-result.mjs";
 * @import { IStrictReachesType } from "../../types/strict-filter-types.mjs";
 */

function includeOnly(pModules, pIncludeFilter) {
  return pIncludeFilter.path
    ? pModules
        .filter((pModule) => moduleMatchesFilter(pModule, pIncludeFilter))
        .map((pModule) => ({
          ...pModule,
          dependencies: pModule.dependencies.filter((pDependency) =>
            dependencyMatchesFilter(pDependency, pIncludeFilter),
          ),
        }))
    : pModules;
}

function includeOnlyFolders(pFolders, pIncludeFilter) {
  return pIncludeFilter.path
    ? pFolders
        .filter((pFolder) => folderMatchesFilter(pFolder, pIncludeFilter))
        .map((pFolder) => ({
          ...pFolder,
          dependencies: (pFolder.dependencies || []).filter((pDependency) =>
            folderDependencyMatchesFilter(pDependency, pIncludeFilter),
          ),
          dependents: (pFolder.dependents || []).filter((pDependent) =>
            folderMatchesFilter(pDependent, pIncludeFilter),
          ),
        }))
    : pFolders;
}

function exclude(pModules, pExcludeFilter) {
  return pExcludeFilter.path
    ? pModules
        .filter((pModule) => !moduleMatchesFilter(pModule, pExcludeFilter))
        .map((pModule) => ({
          ...pModule,
          dependencies: pModule.dependencies.filter(
            (pDependency) =>
              !dependencyMatchesFilter(pDependency, pExcludeFilter),
          ),
        }))
    : pModules;
}

function excludeFolders(pFolders, pExcludeFilter) {
  return pExcludeFilter.path
    ? pFolders
        .filter((pFolder) => !folderMatchesFilter(pFolder, pExcludeFilter))
        .map((pFolder) => ({
          ...pFolder,
          dependencies: (pFolder.dependencies || []).filter(
            (pDependency) =>
              !folderDependencyMatchesFilter(pDependency, pExcludeFilter),
          ),
          dependents: (pFolder.dependents || []).filter(
            (pDependent) => !folderMatchesFilter(pDependent, pExcludeFilter),
          ),
        }))
    : pFolders;
}
/**
 *
 * @param {IModule[]} pModules
 * @param {IStrictReachesType} pReachesFilter
 * @returns {IModule[]}
 */
function filterReaches(pModules, pReachesFilter) {
  // TODO: optimize - avoid re-indexing for each reaches filter
  /** @type {Set<string>} */
  const lModuleNamesToReach = new Set();
  for (const lModule of pModules) {
    if (moduleMatchesFilter(lModule, pReachesFilter)) {
      lModuleNamesToReach.add(lModule.source);
    }
  }

  /** @type {Set<string>} */
  const lReachingModules = new Set();
  const lIndexedModules = new IndexedModuleGraph(pModules);

  for (const lModuleToReach of lModuleNamesToReach) {
    for (const lDependent of lIndexedModules.findTransitiveDependents(
      lModuleToReach,
    )) {
      lReachingModules.add(lDependent);
    }
  }

  return pModules
    .filter(({ source }) => lReachingModules.has(source))
    .map((pModule) => ({
      ...pModule,
      matchesReaches: lModuleNamesToReach.has(pModule.source),
      dependencies: pModule.dependencies.filter(({ resolved }) =>
        lReachingModules.has(resolved),
      ),
    }));
}

/**
 *
 * @param {IFolder[]} pFolders
 * @param {IStrictReachesType} pReachesFilter
 * @returns {IFolder[]}
 */
function filterReachesFolders(pFolders, pReachesFilter) {
  /** @type {Set<string>} */
  const lFolderNamesToReach = new Set();
  for (const lFolder of pFolders) {
    if (folderMatchesFilter(lFolder, pReachesFilter)) {
      lFolderNamesToReach.add(lFolder.name);
    }
  }

  /** @type {Set<string>} */
  const lReachingFolders = new Set();
  const lIndexedFolders = new IndexedModuleGraph(pFolders, "name");

  for (const lFolderToReach of lFolderNamesToReach) {
    for (const lDependent of lIndexedFolders.findTransitiveDependents(
      lFolderToReach,
    )) {
      lReachingFolders.add(lDependent);
    }
  }

  return pFolders
    .filter(({ name }) => lReachingFolders.has(name))
    .map((pFolder) => ({
      ...pFolder,
      matchesReaches: lFolderNamesToReach.has(pFolder.name),
      dependencies: (pFolder.dependencies || []).filter(({ name }) =>
        lReachingFolders.has(name),
      ),
      dependents: (pFolder.dependents || []).filter(({ name }) =>
        lReachingFolders.has(name),
      ),
    }));
}

function tagHighlight(pModules, pHighlightFilter) {
  return pModules.map((pModule) => ({
    ...pModule,
    matchesHighlight: moduleMatchesFilter(pModule, pHighlightFilter),
  }));
}

function tagHighlightFolders(pFolders, pHighlightFilter) {
  return pFolders.map((pFolder) => ({
    ...pFolder,
    matchesHighlight: folderMatchesFilter(pFolder, pHighlightFilter),
  }));
}

export function applyFilters(pModules, pFilters) {
  if (pFilters) {
    let lReturnValue = structuredClone(pModules);

    if (pFilters.exclude) {
      lReturnValue = exclude(lReturnValue, pFilters.exclude);
    }
    if (pFilters.includeOnly) {
      lReturnValue = includeOnly(lReturnValue, pFilters.includeOnly);
    }
    if (pFilters.focus) {
      lReturnValue = addFocus(lReturnValue, pFilters.focus);
    }
    if (pFilters.reaches) {
      lReturnValue = filterReaches(lReturnValue, pFilters.reaches);
    }
    if (pFilters.highlight) {
      lReturnValue = tagHighlight(lReturnValue, pFilters.highlight);
    }
    return lReturnValue;
  }
  return pModules;
}

/**
 * @param {IFolder[]} pFolders
 * @param {import("../../types/strict-filter-types.mjs").IStrictFilterType} pFilters
 * @returns {IFolder[]}
 */
export function applyFiltersToFolders(pFolders, pFilters) {
  if (pFilters) {
    let lReturnValue = structuredClone(pFolders || []);

    if (pFilters.exclude) {
      lReturnValue = excludeFolders(lReturnValue, pFilters.exclude);
    }
    if (pFilters.includeOnly) {
      lReturnValue = includeOnlyFolders(lReturnValue, pFilters.includeOnly);
    }
    if (pFilters.focus) {
      lReturnValue = addFocusToFolders(lReturnValue, pFilters.focus);
    }
    if (pFilters.reaches) {
      lReturnValue = filterReachesFolders(lReturnValue, pFilters.reaches);
    }
    if (pFilters.highlight) {
      lReturnValue = tagHighlightFolders(lReturnValue, pFilters.highlight);
    }
    return lReturnValue;
  }
  return pFolders || [];
}
