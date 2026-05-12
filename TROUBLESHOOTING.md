# 健康银行 - 问题排查记录

## 页面空白（内容不显示）

**现象**：TabBar 和导航栏正常，页面内容区域全白。

**根因**：CSS 自定义属性（`var(--xxx)`）在微信小程序的 scoped 样式中不生效。

**排查过程**：

1. 确认项目构建和基础渲染正常（最简页面可显示）
2. 逐步加回功能：stores → 正常，scoped → 正常
3. CSS 变量 + scoped → **空白**

**结论**：`var(--xxx)` 是元凶。`display: grid` 在小程序中也可能不稳定。

**修复方案**：

| 问题 | 修复 |
|------|------|
| `var(--color-primary)` 等 CSS 变量 | 全部替换为硬编码值，如 `#3b82f6` |
| `var(--space-page)` 等间距变量 | 替换为 `16px` |
| `var(--radius-md)` 等圆角变量 | 替换为 `12px` |
| `var(--shadow-card)` 阴影变量 | 替换为 `0 1px 3px rgba(0,0,0,0.06)` |
| `display: grid; grid-template-columns: ...` | 改为 `display: flex; flex-wrap: wrap` |

**CSS 变量映射表**：

```
--color-primary      → #3b82f6
--color-success      → #10b981
--color-warning      → #f59e0b
--color-danger       → #ef4444
--color-purple       → #8b5cf6
--color-bg           → #f8fafc
--color-card         → #ffffff
--color-text         → #1e293b
--color-text-secondary → #64748b
--color-text-muted   → #94a3b8
--color-border       → #e5e7eb
--color-bg-light     → #f1f5f9
--color-active-bg    → #dbeafe
--color-active-bg-light → #eff6ff
--color-progress-bg  → #e2e8f0
--color-danger-border → #fecaca
--space-page         → 16px
--space-card         → 16px
--space-field        → 12px
--radius-sm          → 8px
--radius-md          → 12px
--radius-lg          → 16px
--shadow-card        → 0 1px 3px rgba(0,0,0,0.06)
```

## services 层 `wx.cloud.database()` 报错

**根因**：`const db = wx.cloud.database()` 写在模块顶层，在 `wx.cloud.init()` 执行前被调用。

**修复**：改为懒加载函数 `function getDb() { return wx.cloud.database() }`，在每个函数内部调用。

## manifest.json 缺少云开发声明

**根因**：`src/manifest.json` 的 `mp-weixin` 配置中没有 `"cloud": true`。

**修复**：添加 `"cloud": true`。

## rtk hook 导致 bash 命令失败

**根因**：`~/.claude/settings.json` 中的 hook 在所有 bash 命令前加 `rtk`，但 `rtk` 未安装。

**现象**：`rtk: command not found` 导致所有 bash 命令失败。

**解决**：在终端中手动运行命令，或在 settings.json 中禁用该 hook。
