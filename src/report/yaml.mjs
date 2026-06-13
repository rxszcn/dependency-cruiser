import { stringify } from "yaml";

/**
 * Returns the results of a cruise in YAML
 *
 * @param {import("../../types/cruise-result").ICruiseResult} pResults
 * @returns {import("../../types/dependency-cruiser").IReporterOutput}
 */
export default function yaml(pResults) {
  return {
    output: stringify(pResults, { lineWidth: 0 }),
    exitCode: 0,
  };
}
