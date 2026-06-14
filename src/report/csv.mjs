import { EOL } from "node:os";
import dependencyToIncidenceTransformer from "./utl/dependency-to-incidence-transformer.mjs";

const DEFAULT_OPTIONS = {
  delimiter: ",",
  showHeader: true,
};

function renderHeader(pModules, pDelimiter) {
  return pModules.map((pModule) => `"${pModule.source}"`).join(pDelimiter);
}

function mapIncidences(pIncidences, pDelimiter) {
  return pIncidences
    .map((pIncidence) => `"${pIncidence.incidence}"`)
    .join(pDelimiter);
}

function renderBody(pModules, pDelimiter) {
  return pModules
    .map(
      (pModule) =>
        `"${pModule.source}"${pDelimiter}${mapIncidences(pModule.incidences, pDelimiter)}${pDelimiter}""`,
    )
    .join(EOL);
}

/**
 * @param {any[]} pModules
 * @param {import("../../types/reporter-options.mjs").ICsvReporterOptions} pOptions
 * @returns {string}
 */
function report(pModules, pOptions) {
  const lOptions = { ...DEFAULT_OPTIONS, ...(pOptions || {}) };
  const lHeader = lOptions.showHeader
    ? `""${lOptions.delimiter}${renderHeader(pModules, lOptions.delimiter)}${lOptions.delimiter}""${EOL}`
    : "";

  return `${lHeader}${renderBody(pModules, lOptions.delimiter)}${EOL}`;
}

/**
 * Returns the results of a cruise in an 'incidence matrix'
 *
 * @param {import("../../types/cruise-result.mjs").ICruiseResult} pResults -
 * the output of a dependency-cruise adhering to ../../schema/cruise-result.schema.json
 * @param {import("../../types/reporter-options.mjs").ICsvReporterOptions} pOptions -
 * options to tweak the output (column delimiter, whether to show the header row)
 * @returns {import("../../types/dependency-cruiser.js").IReporterOutput}
 */
export default function csv(pResults, pOptions) {
  return {
    output: report(dependencyToIncidenceTransformer(pResults.modules), pOptions),
    exitCode: 0,
  };
}
