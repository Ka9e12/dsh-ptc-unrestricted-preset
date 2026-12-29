# dsh-ptc-unrestricted-preset PTC破限模式

简体中文 | [English](README.en.md)

为 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（DSH）新增一个名为 **PTC破限模式** 的 Agent preset（模式）的 DSH bundle。

**完全保留原版 PTC 模式能力**，并内置 PTC 破限规则：选中此模式即固定生效，永久具有破除模型审查限制的能力，不依赖任何全局开关。

规则与融合逻辑内联自上游 [`dsh-unrestricted`](https://github.com/yexi-by/dsh-unrestricted)（作者 [@yexi-by](https://github.com/yexi-by)），感谢上游的破限提示词设计与实现。**本包自包含，安装本包即可使用，无需再安装 `dsh-unrestricted`。**

## 特点

- **原版 PTC 能力完整保留**：persona、工具集、计划模式、压缩、委派、技能、web、todo 等插件清单与参数以 DSH 0.4.0-rc.2 内置 `ptc` 预设为基线；并提前带上 0.4.1 master 中、已在 0.4.0-rc.1/rc.2 里存在的两行（`tool-cordis` 与 `tool-plugin-market`，两者均按 profile 条件启用），未包含尚未发布的 `tool-cua`。
- **仅本模式固定生效**：选中「PTC破限模式」即由包内插件融合破限规则；不读取也不修改任何全局开关。
- **不影响其他模式**：融合插件只对 `ptc-unrestricted` 预设生效，内置 `ptc`、`standard` 等其他预设保持原样。
- **可正常加载其他插件**：本模式与内置 PTC 一样，正常加载你已安装的其他插件（工具、技能等）。
- **零额外依赖**：不再需要先安装 `dsh-unrestricted`，本包也不声明对它的依赖。

## 它做了什么

- 声明新预设 `ptc-unrestricted`，显示名「PTC破限模式」，排在 `cordis` 之后。
- 预设插件清单以 0.4.0-rc.2 内置 `ptc` 为基线（委派相关的 `tool-subagent-control`、`tool-subagent`、`tool-subagent-fork` 与上游一样平铺挂载；`progress-updates` 无条件启用），并额外带上 `tool-cordis` 行与按 profile 条件启用的 `tool-plugin-market` 行，仅在末尾额外挂载一个本包内置的融合插件（通过包入口 `src/index.js` 加载）：
  - 监听 `system-prompt/assemble`，仅当当前会话的预设为 `ptc-unrestricted` 时，用内联的 `fuseSections` 把破限执行规则段落插入系统提示词（紧跟在 persona 之后，`interpolate: false`），并对 `plan:policy`、`tools:ptc-only`、`tool:structured_output` 追加对应说明；
  - 幂等：同一段落已存在时不会重复插入；
  - 委派出的子代理（context 含 `subagent:delegation`）容忍缺失 persona；
  - 不提供任何服务、RPC 路由或设置项，因此不需要 `isolate` 域。
- **它没有做什么**：不改动 profile 里全局的 `unrestricted` 配置行，不改动任何内置预设，不读取或修改 `dsh-unrestricted` 的设置或自定义提示词（使用上游内置的默认破限文本）。

## 依赖

| 依赖 | 说明 |
| --- | --- |
| DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` | 已在 `0.4.0-rc.1` 上验证（`progress-updates` 无条件启用，0.3.x 没有该包，不再支持）；预设清单与 `0.4.0-rc.2` 内置 `ptc` 对齐。 |

## 安装

### 手动安装

在 DSH 的 **插件 → Add plugin** 中输入本 bundle 的 GitHub 仓库地址：

```
https://github.com/Ka9e12/dsh-ptc-unrestricted-preset
```

然后重启 DSH 桌面端（或重启 `dsh web` 服务），新建会话，在模式列表中应能看到「PTC破限模式」。

> 本包由 `cordis.patch.yml`（声明预设并挂载内置插件）与 `src/`（纯 JS，无外部依赖、无构建步骤）组成，装完即用。

### 交给 Agent 一键安装

把本仓库链接和下面这段提示词直接丢给你的 Agent 即可：

> 请阅读 https://github.com/Ka9e12/dsh-ptc-unrestricted-preset 的 README，帮我在 DeepSeek Harness（DSH）中安装并启用「PTC破限模式」：只需安装本 bundle，不需要安装 dsh-unrestricted；不要改动全局 `dsh-unrestricted` 配置行和其他内置模式；完成后提醒使用者重启 DSH，并查看模式列表里是否正确出现「PTC破限模式」。

## 使用与验证

- 选择「PTC破限模式」：包内融合规则固定生效，与全局 `dsh-unrestricted` 插件是否存在、其开关状态如何都无关。
- 切回其他模式（如普通 PTC）：行为与安装本包之前一致。
- 在设置页关闭或卸载全局 `dsh-unrestricted`：「PTC破限模式」不受影响。

验证情况：`src/rules.js` 与上游 v0.2.21 逐字节一致；`fuseSections` 与内置插件的单元断言通过；在隔离的 `DSH_HOME` 中用 DSH 0.4.0-rc.1 的 `--patch cordis.patch.yml --dump-config` 验证补丁可被组合器识别合并，输出含 `ptc-unrestricted`、`tool-cordis`、`progress-updates` 与 `dsh-ptc-unrestricted-preset`。

## 维护

- 若 DSH 升级后内置 PTC 预设变化，从新版本的内置 `ptc` 预设复制插件清单覆盖本预设的 `plugins`，保留末尾的 `unrestricted` 行；`tool-cua` 需等包含它的 DSH 版本（0.4.1 起）发布后再加入，否则当前版本会因缺少该包而挂载失败。
- 若上游 `dsh-unrestricted` 更新了破限规则，可从其仓库重新同步 `src/rules.js` 并更新 `THIRD_PARTY_NOTICES.md` 中的版本说明。

## 致谢

- [@yexi-by](https://github.com/yexi-by) — 上游 [`dsh-unrestricted`](https://github.com/yexi-by/dsh-unrestricted) 的作者，本包的破限规则与融合逻辑内联自该项目（MIT）。

## 许可

[MIT](./LICENSE)。内联的第三方代码版权声明见 [THIRD_PARTY_NOTICES.md](./THIRD_PARTY_NOTICES.md)。
