# dsh-ptc-unrestricted-preset

为 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（DSH）新增一个名为 **PTC破限模式** 的代理预设（Agent preset）的 DSH bundle。

它基于 DSH 内置的 `ptc` 预设：完整复制 PTC 的插件清单与参数，只在预设作用域内额外挂载一个固定启用的 [`dsh-unrestricted`](https://github.com/yexi-by/dsh-unrestricted) 实例。全局破限开关、其他内置预设与它们的原有行为都不受影响。

## 它做了什么

- 声明新预设 `ptc-unrestricted`，显示名为「PTC破限模式」，排在 `cordis` 之后。
- 预设插件列表与内置 `ptc` 一致：persona、工具集、计划模式、压缩、委派、技能、web、todo 等均照原样复制。
- 预设的 `plugins` 末尾多一个 `dsh-unrestricted` 实例：
  - `enabled: true`、`stripHostIdentity: false`，选中该模式即固定生效，不读取也不修改全局开关；
  - `extraPresets: [ptc-unrestricted]`，让插件把本预设当作受支持的预设处理（走 `ptcOnly` 规则融合并注入无限制执行契约段）；
  - `isolate: { connection: true }`，预设内实例不重复注册 `/api/dsh-unrestricted/*` 路由，这些进程级路由归全局实例所有。

**它没有做什么**：不复制插件源码（调用的仍是已安装的 `dsh-unrestricted` 包），不改动 profile 里全局的 `unrestricted` 配置行，不改动任何内置预设，不修改插件设置或自定义提示词。

## 依赖

| 依赖 | 说明 |
| --- | --- |
| DeepSeek Harness `^0.3.0-rc.4` | 已在 `0.3.0-rc.4` 上验证；预设清单复制自该版本的内置 `ptc` 预设，DSH 升级后若内置 PTC 有变化，需要对照更新 `cordis.patch.yml`。 |
| [`dsh-unrestricted`](https://github.com/yexi-by/dsh-unrestricted)（0.2.19 验证） | **必须**在同一 profile 中已安装，否则预设内对 `dsh-unrestricted` 的引用无法解析，该预设挂载会失败。本包不捆绑、不声明对它的 npm 依赖，也不替你安装它。 |

## 安装

1. 先安装破限插件本体（若尚未安装），可参考其 [README](https://github.com/yexi-by/dsh-unrestricted#readme)。桌面端示例：

   ```powershell
   & "$env:LOCALAPPDATA\Programs\DeepSeek Harness\resources\runtime\cli\bin\dsh.cmd" plugin --profile desktop add github:yexi-by/dsh-unrestricted
   ```

2. 安装本 bundle。在 DSH 的 **插件 → Add plugin** 中选择本目录，或使用 CLI：

   ```powershell
   dsh plugin --profile desktop add file:D:\PROJECT\VibeProject\dsh-ptc-unrestricted-preset
   ```

   在支持 `link:` 的 pnpm 环境下，也可以用 `link:` 指向本地目录，便于开发时热重载。

3. 重启 DSH 桌面端（或重启 `dsh web` 服务），新建会话，在模式列表中应能看到「PTC破限模式」。

> 本包是纯配置 bundle（只有 `cordis.patch.yml` 与展示资源），没有运行时 JS 代码，不需要构建步骤。

## 使用与验证

- 选择「PTC破限模式」：破限规则固定生效，与设置页里全局破限开关的开关状态无关。
- 切回其他模式（如普通 PTC）：仍由全局 `unrestricted` 配置行的开关控制，行为与安装本包之前一致。
- 在设置页关闭全局破限开关：其他模式的破限效果停止；「PTC破限模式」不受影响。

本包已在隔离的 `DSH_HOME` 中验证：bundle 可被识别并安装，预设行能激活，`agentPresets/list` 能列出该预设且无挂载失败诊断。真实会话中的系统提示融合行为取决于 `dsh-unrestricted` 插件自身逻辑，未在隔离环境中端到端验证。

## 自定义

- 修改显示名、描述、排序：编辑 `cordis.patch.yml` 中 `preset-ptc-unrestricted` 行的 `name`、`description`、`order`。
- 新增另一个固定破限的预设：复制一份预设行，改 `id`（小写字母、数字、连字符）与 `preset-<id>` 行 id，并把新 id 加入 `extraPresets`。
- 若 DSH 升级后内置 PTC 预设变化，从新版本的内置 `ptc` 预设复制插件清单覆盖本预设的 `plugins`，保留末尾的 `unrestricted` 行。

## 许可

[MIT](./LICENSE)
