---
id: v1-2-0
date: 2026-12-05
title: v1.2.0 已发布
---

## 这一版加了什么

**Stealth v2** 是主角：内核现在会替选定的 App 直接回答它的探测，而不只是把文件藏起来。另外还收了一批细节——主页卡片工坊、英雄卡自定义背景、AI 思考动画。

## Stealth v2

设置里的「内核隐身」页。全部能力都只对勾选的 UID 生效，`init`、`root`、`system_server`、`zygote` 和已授权应用一律旁路，开机默认关闭。

- **隐藏管理器自身** —— 目标 App 探测路径时，凡是包含 `com.spectrum.xenon` 的 native 路径都返回 `-ENOENT`
- **属性分身** —— 把 `/dev/__properties__` 克隆到 `/data/adb/ksu/stealth_props/` 并洗白 13 项敏感属性，内核在 `openat` 层只对目标 App 只读重定向到副本。**不影响你自己的 USB 调试**
- **分区材质伪装** —— 目标 App 看 `/system`、`/vendor`、`/product` 时，`OVERLAYFS` / `TMPFS` 被报成原厂只读
- **抽象 socket 拦截** —— 对 `@magisk`、`@ksu`、`@zygisk`、`@lsposed`、`@frida` 之类的 `AF_UNIX` 探测返回 `-ECONNREFUSED`

内核侧只复用上游的 supercall 分发与稳定 ABI，没有私有结构体偏移，5.10 到 6.18 全兼容。

## 主页

- **Bento 网格** —— 卡片可拖拽排序，1×1 / 2×1 / 1×2 / 2×2 四档尺寸随时互换
- **卡片工坊** —— 四个自定义槽位，可写标题副标题、选四套样式与四种布局、挑十二个图标，点击动作可以是执行一段 Root Shell 并回显输出
- **英雄卡背景** —— 可以换成自己的图片，带方向校正、遮罩暗度滑块与一键清除

## 其它

- AI 实验室三个页面（模块冲突 / 模块解读 / 刷机包审计）换成盲文点阵思考动画
- 底部 TAB 栏的透明度与模糊度联动整个应用的弹出菜单
- 三端版本号与 UAPI 对齐到 `v1.2.0` / `10200` / `UAPI-1`

## 版本号

`versionCode = major * 10000 + minor * 100 + patch`，所以 v1.2.0 是 **10200**。主页显示 `10200-1`（UAPI 1）。

> LKM 刷入 `init_boot` 后必须重启才生效。刷之前请备份 `boot` 与 `init_boot`。
