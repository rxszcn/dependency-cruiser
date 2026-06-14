const DEFAULT_INDENT = 2;
const EOL = "\n";

/**
 * Sample plugin
 *
 * @param {import('../../types/dependency-cruiser').ICruiseResult} pCruiseResult -
 *      the output of a dependency-cruise adhering to dependency-cruiser's
 *      cruise result schema
 * @param {import('../../types/reporter-options').IBaselineReporterOptions} [pOptions]
 * @return {import('../../types/dependency-cruiser').IReporterOutput} -
 *      output: some stats on modules and dependencies in json format
 *      exitCode: 0
 */
export default function baseline(pCruiseResult, pOptions) {
  const lIndent = pOptions?.indent ?? DEFAULT_INDENT;
  return {
    output:
      JSON.stringify(
        pCruiseResult.summary.violations,
        null,
        lIndent,
      ) + EOL,
    exitCode: 0,
  };
}
