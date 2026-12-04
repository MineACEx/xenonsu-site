# 内核隐身

Stealth 让内核在**指定 App 询问时给出另一个答案**。它不改文件、不挂钩用户态、不需要 Magisk 或
Shamiko 之类的外部模块——全部在内核里完成，开关就在管理器设置页的「内核隐身」。

先把一句话说清楚：这套东西的作用是**让检测方看不到你的 root**，不是让 root 本身变安全。
它不改变授权模型，也不扩大任何一个 App 的权限。

## 谁会被拦，谁不会

| 项目 | 说明 |
| :--- | :--- |
| 生效对象 | 你在名单里勾选的 App，按 UID 记录 |
| 永久旁路 | `init`、`root`、`system_server`、`zygote`、`shell`、`ksud`，以及**已授权 root 的应用** |
| 开机默认 | 关闭。`boot_completed` 之前不工作，安全模式下自动熔断 |
| 系统目录 | `/system`、`/data`、`/proc`、`/dev` 不能作为自定义隐藏前缀 |

旁路是硬编码的。一个已经拿到 root 的应用要是被隐藏了，它自己的 su 就调不通——那是自相矛盾，
所以名单和授权列表永远不会重叠。

## 六项核心能力

### 路径与痕迹隐身

拦截 `newfstatat`、`faccessat`、`faccessat2`、`openat`、`statx`、`readlinkat`，对 `/data/adb`、`/dev/ksu`、
`su` 这些内置黑名单以及你自己加的前缀直接返回 `-ENOENT`。目标 App 看到的不是「拒绝访问」，而是
「这个东西不存在」——两者的区别，检测方分得很清楚。

### 内核版本伪装（`uname -r`）

按目标 App 独立覆写 `uname` 返回的内核 release 字符串，避免第三方自定义内核后缀直接暴露刷机痕迹。

### 管理器自身

除了上面那批路径，凡是包含包名（`com.spectrum.xenon`）的 native 路径探测也一并返回 `-ENOENT`。
否则改个包名就能躲、不改就被抓，隐身等于没做。

### 属性分身

`/dev/__properties__` 会被克隆到 `/data/adb/ksu/stealth_props/`，并在副本里洗白 13 项：
`ro.boot.verifiedbootstate=green`、`ro.boot.flash.locked=1`、`sys.usb.state=none`、`init.svc.adbd=stopped` 等。
内核在 `openat` 层**只对目标 App 只读重定向**到这份副本。

你自己的 `adb`、USB 调试、开发者选项全部照常——被改的只是那个 App 眼里的世界。

### 分区材质

目标 App 对 `/system`、`/vendor`、`/product`、`/odm`、`/system_ext` 做 `statfs` / `fstatfs` 时，
`OVERLAYFS_SUPER_MAGIC` 和 `TMPFS_MAGIC` 会被改写成原厂的 `EROFS_SUPER_MAGIC_V1`。
overlayfs 意味着系统被改过，这条几乎是所有完整性检测的第一问。

### 抽象 socket

对 `@magisk`、`@ksu`、`@kernelsu`、`@zygisk`、`@lsposed`、`@riru`、`@frida`、`@adbd` 的 `AF_UNIX` 探测
返回 `-ECONNREFUSED`。检测方惯用的手法是去连一下这些 socket，连上了就说明有东西在。

## 探针雷达

内核维护一个 64 条的环形缓冲，记录最近命中过哪些拦截、来自哪个 UID、哪条 syscall。
隐身页右上角可以手动刷新，看到实时状态和命中日志。**它只记命中，不记全量调用**——
否则本身就是新的泄露面。

## 它为什么不会把手机刷成砖

内核侧只复用上游 KernelSU 已有的 `ksu_syscall_dispatcher`、`__nocfi`、RCU 和稳定的公开 syscall ABI，
**没有私有结构体偏移，也没有依赖未导出符号**。所以 5.10 到 6.18 全矩阵是同一份逻辑，不需要为每个
KMI 单独维护一套钩子——那才是这类功能最容易玩脱的地方。

## 什么时候它帮不上忙

- **内核完整性校验**。如果对方读的是你自己内核的签名或者 boot 校验状态本身，内核层的伪装越不过去。
- **硬件级证明**。TEE / StrongBox 里跑出来的结论，改不了。
- **原生崩溃或行为异常**。撞库式的行为检测不看路径，只看你的 App 干了什么。

最后一条尤其重要：隐身解决的是「静态特征被扫到」，不是「行为被判定为可疑」。
