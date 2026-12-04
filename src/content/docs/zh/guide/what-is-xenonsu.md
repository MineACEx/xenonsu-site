# XenonSU 是什么

XenonSU 是一个基于 [KernelSU](https://github.com/tiann/KernelSU) 的 Android root 方案。它完整保留上游 KernelSU 的
supercall ABI、模块格式与授权语义，内核侧在此之上叠加了默认关闭的 **Stealth v2** 隐身引擎；管理器应用则基于
[COUI](https://github.com/suqi8/coui)（ColorOS 17 设计语言的 Compose Multiplatform 移植）彻底重建。

名字取自希腊语「彩色」，这正是重点：管理器该像是属于一台 ColorOS 设备，而不是一个碰巧能跑在上面的
通用 Android 应用。

## 它是什么

- **内核级 root 方案。** root 由内核模块授予，不靠改系统分区。磁盘上不留修改痕迹。
- **模块宿主。** 模块安装到 `/data/adb/modules`，由内核在开机时挂载，与 KernelSU 完全一致。
- **授权管理器。** 你不授予，就没有应用能拿到 root；授权按 UID 记录，跨版本保留。
- **COUI 应用。** 主页、超级用户、模块、设置、外观、关于，全部用 ColorOS 17 组件库绘制。

## 它不是什么

- **不是破坏兼容性的魔改分支。** 内核侧完整沿用上游 KernelSU 的 supercall ABI 与 `ksud` 契约，Stealth v2 仅复用稳定公开接口且开机默认关闭，不破坏上游模块与工具链。
- **不是新的模块格式。** `module.prop`、`post-fs-data.sh`、`service.sh` 等都没有改动；
  XenonSU 模块就是 KernelSU 模块。
- **不是订阅制。** GPL-3.0，无账号，无遥测。

## 环境要求

| | |
| :--- | :--- |
| Android | LKM 模式需要 12 以上；管理器本身需 13+ |
| 内核 | LKM 需 GKI `android12-5.10` 至 `android17-6.18` |
| 架构 | arm64-v8a |
| 解锁 Bootloader | 刷入补丁镜像必需 |

## 下一步

- [安装](/zh/guide/installation) — 刷入补丁镜像。
- [LKM 模式](/zh/guide/lkm) — 它做什么，以及什么时候会失败。
