import { EOL } from "node:os";
import dependencyToIncidenceTransformer from "./utl/dependency-to-incidence-transformer.mjs";

const DEFAULT_OPTIONS = {
  separator: ",",
  includeHeader: true,
};

function renderHeader(pModules, pSeparator) {
  return pModules.map((pModule) => `"${pModule.source}"`).join(pSeparator);
}

function mapIncidences(pIncidences, pSeparator) {
  return pIncidences
    .map((pIncidence) => `"${pIncidence.incidence}"`)
    .join(pSeparator);
}

function renderBody(pModules, pSeparator) {
  return pModules
    .map(
      (pModule) =>
        `"${pModule.source}"${pSeparator}${mapIncidences(pModule.incidences, pSeparator)}${pSeparator}""`,
    )
    .join(EOL);
}

function report(pModules, pOptions) {
  const lOptions = { ...DEFAULT_OPTIONS, ...pOptions };
  const lSeparator = lOptions.separator;
  let lReturnValue = "";

  if (lOptions.includeHeader) {
    lReturnValue += `""${lSeparator}${renderHeader(pModules, lSeparator)}${lSeparator}""${EOL}`;
  }

  lReturnValue += `${renderBody(pModules, lSeparator)}${EOL}`;

  return lReturnValue;
}

/**
 * Returns the results of a cruise in an 'incidence matrix'
 *
 * @param {import("../../types/cruise-result.mjs").ICruiseResult} pResults -
 * the output of a dependency-cruise adhering to ../../schema/cruise-result.schema.json
 * @param {import("../../types/reporter-options.mjs").ICSVReporterOptions} pOptions -
 * options to tweak the output of the csv reporter (separator, includeHeader)
 * @returns {import("../../types/dependency-cruiser.js").IReporterOutput}
 */
export default function csv(pResults, pOptions) {
  return {
    output: report(
      dependencyToIncidenceTransformer(pResults.modules),
      pOptions,
    ),
    exitCode: 0,
  };
}
