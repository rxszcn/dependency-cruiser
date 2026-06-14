const DEFAULT_INDENT = 2;
const EOL = "\n";
/**
 * Returns the results of a cruise in JSON
 *
 * @param {import("../../types/cruise-result").ICruiseResult} pResults
 * @param {import("../../types/reporter-options").IJSONReporterOptions} [pOptions]
 * @returns {import("../../types/dependency-cruiser").IReporterOutput}
 */
export default function json(pResults, pOptions) {
  const lIndent = pOptions?.indent ?? DEFAULT_INDENT;
  return {
    output: JSON.stringify(pResults, null, lIndent) + EOL,
    exitCode: 0,
  };
}
