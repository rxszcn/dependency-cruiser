import yaml from "js-yaml";

const EOL = "\n";

/**
 * Returns the results of a cruise in YAML format
 *
 * @param {import("../../types/cruise-result").ICruiseResult} pResults
 * @returns {import("../../types/dependency-cruiser").IReporterOutput}
 */
export default function yamlReporter(pResults) {
  return {
    output: yaml.dump(pResults, { lineWidth: 0 }) + EOL,
    exitCode: 0,
  };
}
