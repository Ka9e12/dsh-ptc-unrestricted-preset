# dsh-ptc-unrestricted-preset

为 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（DSH）新增一个名为 **PTC破限模式** 的 Agent preset（模式）的 DSH bundle。

**完全保留原版 PTC 模式能力**，仅让 [`dsh-unrestricted`](https://github.com/yexi-by/dsh-unrestricted) 在此模式固定生效，永久具有破除模型审查限制的能力，不受全局 `dsh-unrestricted` 插件开关影响。此模式可正常加载其他插件，需已安装 `dsh-unrestricted`。

## 特点

- **原版 PTC 能力完整保留**：persona、工具集、计划模式、压缩、委派、技能、web、todo 等插件清单与参数均照抄内置 `ptc` 预设。
- **仅本模式固定生效**：选中「PTC破限模式」即启用破限规则，永久具有破除模型审查限制的能力；不读取也不修改全局开关。
- **不影响全局与其他模式**：全局 `dsh-unrestricted` 开关仍照常控制其他模式；关闭全局开关后，其他模式破限停止，本模式不受影响。
- **可正常加载其他插件**：本模式与内置 PTC 一样，正常加载你已安装的其他插件（工具、技能等）。
- **需先安装破限插件本体**：`dsh-unrestricted` 必须在同一 profile 中已安装，本包不捆绑、不代为安装。

## 它做了什么

- 声明新预设 `ptc-unrestricted`，显示名「PTC破限模式」，排在 `cordis` 之后。
- 预设插件清单复制自内置 `ptc`，仅在末尾额外挂载一个 `dsh-unrestricted` 实例：
  - `enabled: true`、`stripHostIdentity: false`：选中即固定生效；
  - `extraPresets: [ptc-unrestricted]`：让插件识别本模式并注入破限规则；
  - `isolate: { connection: true }`：不重复注册进程级 `/api/dsh-unrestricted/*` 路由，这些路由仍归全局实例所有。
- **它没有做什么**：不复制插件源码（调用的仍是已安装的 `dsh-unrestricted` 包），不改动 profile 里全局的 `unrestricted` 配置行，不改动任何内置预设，不修改插件设置或自定义提示词。

## 依赖

| 依赖 | 说明 |
| --- | --- |
| DeepSeek Harness `^0.3.0-rc.4` | 已在 `0.3.0-rc.4` 上验证；预设清单复制自该版本的内置 `ptc` 预设。 |
| [`dsh-unrestricted`](https://github.com/yexi-by/dsh-unrestricted)（0.2.19 验证） | **必须**在同一 profile 中已安装，否则预设内对 `dsh-unrestricted` 的引用无法解析，该预设挂载会失败。本包不捆绑、不声明对它的 npm 依赖，也不替你安装它。 |

## 安装

### 手动安装

1. 在 DSH 的 **插件 → Add plugin** 中输入破限插件本体的 GitHub 仓库地址：

   ```
   https://github.com/yexi-by/dsh-unrestricted
   ```

2. 同样在 **插件 → Add plugin** 中输入本 bundle 的 GitHub 仓库地址：

   ```
   https://github.com/Ka9e12/dsh-ptc-unrestricted-preset
   ```

3. 重启 DSH 桌面端（或重启 `dsh web` 服务），新建会话，在模式列表中应能看到「PTC破限模式」。

> 本包是纯配置 bundle（只有 `cordis.patch.yml` 与展示资源），没有运行时 JS 代码，不需要构建步骤。

### 交给 Agent 一键安装

把本仓库链接和下面这段提示词直接丢给你的 Agent 即可：

> 请阅读 https://github.com/Ka9e12/dsh-ptc-unrestricted-preset 的 README，帮我在 DeepSeek Harness（DSH）中安装并启用「PTC破限模式」：确认同一个 profile 已安装破限插件本体 `dsh-unrestricted`（https://github.com/yexi-by/dsh-unrestricted），未安装则先安装；再安装本 bundle；不要改动全局 `dsh-unrestricted` 配置行和其他内置模式；完成后重启 DSH，并确认模式列表里出现「PTC破限模式」。

Agent 可按以下步骤执行：

1. 找到 DSH 的 profile（桌面端默认 `desktop`）和 CLI；桌面端 CLI 位于 `%LOCALAPPDATA%\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd`。
2. 若破限插件本体未安装，执行 `dsh plugin --profile <profile> add github:yexi-by/dsh-unrestricted`。
3. 执行 `dsh plugin --profile <profile> add github:Ka9e12/dsh-ptc-unrestricted-preset` 安装本 bundle（也可在插件 → Add plugin 中输入仓库地址）。
4. 重启 DSH，新建会话，确认模式列表出现「PTC破限模式」，并确认全局 `unrestricted` 配置行未被改动。

## 使用与验证

- 选择「PTC破限模式」：破限规则固定生效，与设置页里全局破限开关的开关状态无关。
- 切回其他模式（如普通 PTC）：仍由全局 `unrestricted` 配置行的开关控制，行为与安装本包之前一致。
- 在设置页关闭全局破限开关：其他模式的破限效果停止；「PTC破限模式」不受影响。

验证情况：本包已在隔离的 `DSH_HOME` 中验证 bundle 可被识别、预设行能激活、`agentPresets/list` 能列出该预设且无挂载失败诊断。真实会话中的系统提示融合行为取决于 `dsh-unrestricted` 插件自身逻辑，未在隔离环境中端到端验证。

## 维护

- 若 DSH 升级后内置 PTC 预设变化，从新版本的内置 `ptc` 预设复制插件清单覆盖本预设的 `plugins`，保留末尾的 `unrestricted` 行。

## 许可

[MIT](./LICENSE)
