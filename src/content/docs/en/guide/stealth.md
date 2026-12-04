# Stealth

Stealth lets the kernel **give a different answer when a specific app asks**. It does not modify files,
hook userspace, or need an external module like Magisk or Shamiko — it all happens in the kernel, and the
switch lives in the manager under Settings → Stealth.

One thing stated plainly up front: this makes the checker **unable to see your root**. It does not make
root itself safer, does not change the permission model, and does not widen any app's privileges.

## Who is affected, who is not

| Item | Detail |
| :--- | :--- |
| Applies to | the apps you tick, recorded by UID |
| Always bypassed | `init`, `root`, `system_server`, `zygote`, `shell`, `ksud`, and **any app already granted root** |
| Default after boot | Off. Nothing runs before `boot_completed`, and safe mode trips it |
| System paths | `/system`, `/data`, `/proc`, `/dev` cannot be used as a custom hidden prefix |

The bypass is hard-coded. Hiding an app that already holds root would break its own `su` call — a
contradiction — so the hide list and the allowlist can never overlap.

## Core capabilities

### Paths and traces

Intercepts `newfstatat`, `faccessat`, `faccessat2`, `openat`, `statx` and `readlinkat`, returning `-ENOENT`
for built-in blacklist entries such as `/data/adb`, `/dev/ksu` and `su`, plus any prefix you add. The target
app is not told "permission denied" but "this does not exist", and a detector tells those apart easily.

### Per-app `uname -r` spoofing

Overrides the kernel release string returned by `uname` independently per target app, preventing custom kernel suffixes from giving away a modified build.

### The manager itself

Beyond that list, any native path probe containing the package name (`com.spectrum.xenon`) also returns
`-ENOENT`. Otherwise renaming the package would be enough to escape, and hiding it would be pointless.

### Property shadow

`/dev/__properties__` is cloned to `/data/adb/ksu/stealth_props/` with thirteen properties sanitised:
`ro.boot.verifiedbootstate=green`, `ro.boot.flash.locked=1`, `sys.usb.state=none`, `init.svc.adbd=stopped`
and others. At the `openat` layer the kernel redirects **only the target app, read-only**, to that copy.

Your own `adb`, USB debugging and developer options are untouched — only that app's view of the world
changes.

### Partition material

When a target app calls `statfs` / `fstatfs` on `/system`, `/vendor`, `/product`, `/odm` or `/system_ext`,
`OVERLAYFS_SUPER_MAGIC` and `TMPFS_MAGIC` are rewritten to the stock `EROFS_SUPER_MAGIC_V1`. An overlayfs
mount means the system was modified, and that is the first question almost every integrity check asks.

### Abstract sockets

`AF_UNIX` probes for `@magisk`, `@ksu`, `@kernelsu`, `@zygisk`, `@lsposed`, `@riru`, `@frida` and `@adbd`
return `-ECONNREFUSED`. Connecting to those sockets is the usual shortcut: if the connection succeeds,
something is there.

## Probe radar

The kernel keeps a 64-entry ring buffer of recent interceptions — which syscall, from which UID. The
refresh button in the top right of the Stealth page reads it live. **It records hits only, never every
call**, because a full log would itself be a new leak.

## Why it does not brick the device

The kernel side reuses upstream KernelSU's existing `ksu_syscall_dispatcher`, `__nocfi`, RCU and the stable
public syscall ABI. **There are no private struct offsets and no reliance on unexported symbols**, so the
same logic covers 5.10 through 6.18 rather than needing a hook set per KMI — which is exactly where this
kind of feature usually goes wrong.

## When it cannot help

- **Kernel integrity checks.** If the other side reads your kernel's own signature or the boot verification
  state itself, a kernel-level disguise does not get past it.
- **Hardware-backed proof.** Anything decided inside TEE / StrongBox cannot be edited.
- **Native crashes or behavioural anomalies.** Behavioural detection does not look at paths; it looks at
  what your app did.

The last one matters most: Stealth defeats *static fingerprints*, not *a judgement that the behaviour looks
suspicious*.
