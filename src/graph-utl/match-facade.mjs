import { getCachedRegExp } from "#utl/regex-util.mjs";

export function filenameMatchesPattern(pFullPathToFile, pPattern) {
  return getCachedRegExp(pPattern).test(pFullPathToFile);
}

export function moduleMatchesFilter(pModule, pFilter) {
  // modules identify themselves with 'source', folders with 'name'
  return filenameMatchesPattern(pModule.source ?? pModule.name, pFilter.path);
}

export function dependencyMatchesFilter(pDependency, pFilter) {
  // module dependencies refer to their target with 'resolved', folder
  // dependencies with 'name'
  return filenameMatchesPattern(
    pDependency.resolved ?? pDependency.name,
    pFilter.path,
  );
}
