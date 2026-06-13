# 设计：YAML 输出格式 reporter

- 日期：2026-06-13
- 状态：已认可（待 spec 复审 → writing-plans）

## 目标

为 dependency-cruiser 增加 `yaml` 输出格式，使 `depcruise --output-type yaml src` 能输出 YAML 格式的 cruise 结果。

## 非目标

- 不对 `ICruiseResult` 做裁剪、汇总或重排——输出是 json reporter 的 YAML 等价物（全量忠实 dump）。
- 不为 yaml 引入可调 reporter 选项（不动 schema 的 `ReporterOptionsType`）。
- 不做超出"最小范围"的文档改动（不动 README、不动 init-config 模板注释）。

## 关键决策：序列化方案

引入 **`yaml` 包（eemeli/yaml）** 做序列化（用户在方案选择中确定）。

- 理由：自身零依赖、维护活跃，`stringify()` 能正确处理所有 YAML 边界情况（字符串里的冒号、`#`、引号、换行等的引用/转义），避免手写序列化器的转义风险。
- 代价：在一个极度克制依赖的库里新增一个运行时依赖。因此必须在 `package.json` 的 `we-have-these-dependencies-because.dependencies` 中登记理由（与该仓库为每个生产依赖写理由的惯例一致）。
- 备选（未采纳）：手写零依赖序列化器（与现有 csv/dot/markdown/mermaid 手写风格一致，但有转义边界风险）；`js-yaml`（与 `yaml` 权衡相近，API 偏老）。

## 数据流

与 json reporter 完全对称：`getReporter("yaml")` 从 `src/report/index.mjs` 的 `TYPE2MODULE` 解析到 `./yaml.mjs`，该模块默认导出函数接收 `ICruiseResult`，用 `stringify()` 全量序列化，返回 `{ output, exitCode: 0 }`。

## reporter 实现

新建 `src/report/yaml.mjs`（遵循 budapestian 命名：参数 `p` 前缀）：

```js
import { stringify } from "yaml";

/**
 * Returns the results of a cruise in YAML
 *
 * @param {import("../../types/cruise-result.mjs").ICruiseResult} pResults -
 * the output of a dependency-cruise adhering to ../../schema/cruise-result.schema.json
 * @returns {import("../../types/dependency-cruiser.js").IReporterOutput}
 */
export default function yaml(pResults) {
  return {
    output: stringify(pResults, { lineWidth: 0 }),
    exitCode: 0,
  };
}
```

要点：
- `stringify()` 默认已带结尾换行，**不**像 json.mjs 那样再 `+ EOL`（避免重复换行）。实现时确认默认行为，确保输出以单个 `\n` 结尾。
- `lineWidth: 0` 关闭折行，避免长字符串（文件路径、正则、规则注释）被折断，保证可读性与 round-trip 稳定。

## 必需改动（功能闭环）

1. **`src/report/yaml.mjs`**（新建）——见上。
2. **`src/report/index.mjs`**——`TYPE2MODULE` 中按字母序加入 `["yaml", "./yaml.mjs"]`。
3. **`tools/schema/output-type.mjs`**——`OutputType.oneOf[0].enum` 数组加入 `"yaml"`（这是 output type 的权威来源）。
4. **`types/shared-types.d.mts`**——`OutputType` 联合类型加入 `| "yaml"`。
5. **`package.json`**——`dependencies` 加入 `yaml`（精确锁版本，与本仓不带 caret 的运行时依赖风格一致；版本由 `npm install yaml` 解析为最新稳定 2.x），并在 `we-have-these-dependencies-because.dependencies` 加一行理由。
6. **安装与构建**：
   - `npm install yaml` —— 更新 `node_modules` 与 `package-lock.json`。
   - `make build`（即 `npm run build`）—— 经 `tools/generate-schemas.utl.mjs` 与 `tools/generate-schema-validator.utl.mjs` 重新生成 `src/schema/configuration.schema.json` 与 `src/schema/configuration.validate.mjs`（以及 `src/meta.cjs`）。**这两个是生成产物，不手改。** 若不重新生成，运行时 ajv 校验器（`configuration.validate.mjs`）会拒绝 `--output-type yaml`。

## 文档改动（最小范围）

7. **`bin/dependency-cruise.mjs`**——`--output-type <type>` 的帮助文案 `e.g.` 列表追加 `yaml`。
8. **`doc/cli.md`** 与 **`doc/options-reference.md`**——在列出 output type 的位置补充 `yaml`。

（注：CLI 层 `--output-type` 是自由字符串，无 commander `.choices()`，故无需在 CLI 解析层做枚举登记；真正的校验在 schema。）

## 测试

新建 `test/report/yaml/yaml.spec.mjs`：
- 复用现有某个 `__mocks__` cruise-result 夹具（如 `test/report/error/__mocks__/everything-fine.mjs` 之类，实现时择一可直接 import 的）。
- 断言：`output` 为字符串；`exitCode === 0`；用 `yaml` 的 `parse(output)` round-trip 回去与原始输入 deep-equal（强正确性校验，验证全量忠实序列化）。
- 测试 ID 前缀遵循本仓 mocha 约定（`[U]` 单元测试）。

## 验证（完成前必跑）

- `make build` 后确认 `src/schema/configuration.schema.json` 的 OutputType 枚举中出现 `"yaml"`。
- 冒烟：`node ./bin/dependency-cruise.mjs --output-type yaml src` 被接受且输出 YAML。
- `npm test`（至少新增 spec 通过）。
- `npm run lint:types`（`OutputType` 改动通过类型检查）。
- `npm run lint:eslint`（新文件符合 budapestian / security 规则）。

## 风险与注意

- 生成产物（`src/schema/*.json`、`*.validate.mjs`、`src/meta.cjs`）必须经构建生成，不可手改。
- `yaml` 版本精确锁定，由实际 `npm install` 解析，不在文档中臆测具体号。
- `stringify` 的结尾换行与 `lineWidth` 行为在实现时以实际输出为准确认。
