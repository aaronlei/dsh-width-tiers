<h1 align="center">dsh-width-tiers</h1>

<p align="center">DeepSeek Harness Web GUI 的对话区内容宽度档位插件。</p>

<p align="center">
  <a href="README.md">English</a> | <a href="README.zh.md">中文</a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/dsh-width-tiers"><img alt="npm" src="https://img.shields.io/npm/v/dsh-width-tiers?style=flat-square"></a>
  <a href="https://github.com/aaronlei/dsh-width-tiers"><img alt="GitHub stars" src="https://img.shields.io/github/stars/aaronlei/dsh-width-tiers?style=flat-square"></a>
  <a href="LICENSE"><img alt="MIT" src="https://img.shields.io/badge/license-MIT-yellow?style=flat-square"></a>
  <a href="https://www.npmjs.com/package/dsh-width-tiers"><img alt="Node version" src="https://img.shields.io/node/v/dsh-width-tiers?style=flat-square"></a>
  <a href="#兼容性"><img alt="DSH 0.2.2+ / 0.3.x / 0.4.x" src="https://img.shields.io/badge/DSH-0.2.2%2B%20%7C%200.3.x%20%7C%200.4.x-blue?style=flat-square"></a>
</p>

## 档位

| 档位 | 内容宽度 | 侧边栏 |
| --- | --- | --- |
| 标准 | 应用默认：`max(680px, min(列宽 × 0.64, 880px))` | 不动 |
| 中等 | 1120px | 不动 |
| 宽 | 1280px | 不动 |
| 超宽 | 1400px | 不动 |
| 全宽 | `max(640px, 列宽 − 176px)` | 收起为图标轨道 |
| 自定义 | 原生拖拽记录或菜单输入的宽度 | 不动 |

固定档和自定义宽度会被应用钳制到 `max(640px, 列宽 − 176px)`；标准档
使用应用默认的 680–880px。菜单按档位定义显示名义宽度（1120/1280/1400），
只有按钮显示钳制后的实际宽度（例如 800px 列宽下「宽」在菜单里是 1280px，
选中后按钮显示 640px）。「全宽」跟随当前列宽最大值并标注「收起侧栏」，
因此选中它后列宽变大，它自己的数值也会随之变化。

## 特性

- 走应用原生宽度通道（`--dsh-chat-user-width` 与
  `dsh.conversation.contentWidth`），自带拖拽手柄始终可用。
- 记住当前档位，下次打开自动恢复；安装前用原生手柄拖出的宽度会作为
  「自定义」接管，状态与实际宽度一致。
- 可在菜单里直接输入精确的自定义宽度，或用 − / + 按 10px 步进；数值会夹紧到
  当前列宽的 640px 至上限，原生手柄拖拽仍会记录自定义宽度。
- 插件设置页（插件 → 宽度档位 → 设置）提供同样的档位、自定义宽度输入与
  − / + 步进；修改会持久化，回到会话即生效。
- 首次安装时出现一次指向选择按钮的提示气泡，提示消失前按钮保持完整显示。
- 拖动原生手柄时自动收起菜单；落定宽度通过 `aria-live` 状态区播报，读屏可用。
- 跟随 **设置 → 语言**（中文 / English / 日本語 / Español / Français / Deutsch / Русский / Português），
  包括设置页插件卡片的标题与简介（`locale/<lang>.json`）。
- 菜单行显示档位定义，按钮显示实际生效的宽度。
- 菜单支持方向键、Home/End、Esc、Tab，并恢复焦点。
- 档位选择跨标签页同步。
- 支持 `prefers-reduced-motion`。
- 不碰右侧面板；只有「全宽」会收起左侧栏，随时可以再展开。

## 安装

```bash
dsh plugin --profile web add dsh-width-tiers
```

重启 `dsh web` 并硬刷新页面。右下角会出现六条横条的圆形按钮，插件「设置」
标签（插件 → 宽度档位 → 设置）里也有同一套控制项。

本地目录：

```bash
dsh plugin --profile web add link:/path/to/dsh-width-tiers
```

## 使用

- 插件设置页（插件 → 宽度档位 → 设置）提供档位选择、自定义宽度输入与
  − / + 步进；修改后回到会话生效。
- 点击圆形按钮选择档位。
- 在菜单输入框里输入自定义宽度并按 Enter，或用 − / + 步进；会切到「自定义」
  并保持菜单打开，便于继续微调。
- 首次选择「自定义」会在右侧边缘显示引导；拖动原生手柄记录宽度。
- 拖动任意原生手柄都会切换到「自定义」；拖拽期间插件让位于应用。
- 「标准」清除宽度偏好，回到应用默认宽度。
- 「全宽」收起左侧栏，图标轨道仍可随时展开。

## 原理

- 挂载到 frame 级 `shell.overlay` 插槽，由插件 fiber 持有 controller 生命周期；
  插件卸载后不残留监听器或定时器。
- 同时向插件页的 `plugins.bundle.config` 插槽（key 为 bundle 包名
  `dsh-width-tiers`）贡献一张卡片，使插件「设置」标签呈现同一套控制项；
  两个入口共用一个 controller 与同一份注入面。
- controller 发布不可变快照（档位、菜单、引导），React picker 只负责渲染并
  派发动作；视图重挂载不需要重建观察者。
- 定位声明 `--dsh-chat-content-width` 的对话 body（优先
  `[data-conversation-content]`，跳过右侧栏的 embedded 对话），在该元素
  自身上写入 `--dsh-chat-user-width`：DSH 0.2.3 起这个自定义属性注册为
  `inherits: false`，写在父级不会到达解析它的 `var()`。
- 应用偏好保存设定值，只有行内宽度按 `max(640px, 列宽 − 176px)` 钳制。
- 用 `ResizeObserver` 观察列宽，让「全宽」跟随左右栏与窗口变化。
- 面板操作走 `ctx.layout`，文案注册走 `ctx.locale`。

## 兼容性

- DSH Web 0.2.x / 0.3.x / 0.4.x，带 `web` profile：浮层用 `shell.overlay`，
  设置卡片用 `plugins.bundle.config`（key 为 bundle 包名），二者都走 `slots`
  服务；`engines.dsh` 声明为 `>=0.2.2-rc.3 <0.5.0-0`。
- 宽度轴已按 DSH 0.2.2-rc.3、0.2.3-alpha.2 与 0.3.0-rc.4 在真实 Web UI 中实测：
  640px 下限、176px 手柄预留、`--dsh-chat-*` 变量、`data-width-handle`、layout/locale 服务。
- DSH 0.4.0-rc.1：在 Linux 的 Web profile 真实 UI 中冒烟通过——浮层、插件设置
  卡片、档位 / 自定义 / 全宽 / 标准档切换、宽度偏好持久化与最终解析宽度。
  `plugins.bundle.config` 自 0.2.2-rc.3 起就存在，但设置卡片本身尚未在
  0.2.x / 0.3.x 上实测；本次冒烟未覆盖原生手柄拖拽。
- 窄屏适配侧栏抽屉（`data-sidebar-drawer`）：抽屉打开时隐藏选择器；
  软键盘弹出时按钮与菜单随之上移。

## 开发

```bash
pnpm install
pnpm build        # src/ -> lib/（宿主入口 + loader 包装的客户端 bundle）
pnpm typecheck
pnpm test         # vitest：controller（jsdom）+ picker/设置卡片组件测试
pnpm verify:client
```

源码在 `src/`（`src/index.ts` 是无副作用的宿主入口，功能在
`src/client/`），`lib/` 是构建后的发布内容。vitest 直接测试源码：
controller 跑在 jsdom 下，picker 与设置卡片用 Testing Library 渲染，不需要启动真实
DSH。`verify:client` 校验构建产物的 loader 契约。开发需要 Node 22+ 与 pnpm。

## 注意

- 窄窗口下较宽的固定档位会被应用钳制。
- 窄窗口下拖出的自定义宽度会先被应用钳制，再被记录。

## 许可证

MIT — 见 [LICENSE](LICENSE)。Copyright (c) 2026 aaronlei。
