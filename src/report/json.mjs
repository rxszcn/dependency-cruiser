const DEFAULT_JSON_INDENT = 2;
const EOL = "\n";
/**
 * Returns the results of a cruise in JSON
 *
 * @param {import("../../types/cruise-result").ICruiseResult} pResults
 * @param {import("../../types/reporter-options").IJSONReporterOptions} pReporterOptions
 * @returns {import("../../types/dependency-cruiser").IReporterOutput}
 */
export default function json(pResults, pReporterOptions) {
  const lIndent = pReporterOptions?.indent ?? DEFAULT_JSON_INDENT;
  return {
    output: JSON.stringify(pResults, null, lIndent) + EOL,
    exitCode: 0,
  };
}
