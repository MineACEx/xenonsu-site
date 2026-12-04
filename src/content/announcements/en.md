---
id: v1-2-0
date: 2026-12-05
title: v1.2.0 is out
---

## What this release adds

**Stealth v2** is the headline: the kernel now answers a selected app's probes itself instead of merely hiding files. Alongside it, a batch of smaller work — a home card workshop, a replaceable hero card background, and the AI thinking animation.

## Stealth v2

The Stealth page in Settings. Every capability applies only to the UIDs you tick; `init`, `root`, `system_server`, `zygote` and already-authorised apps bypass all of it, and it is off by default after boot.

- **Hides the manager itself** — when a target app probes a native path containing `com.spectrum.xenon`, it gets `-ENOENT`
- **Property shadow** — `/dev/__properties__` is cloned to `/data/adb/ksu/stealth_props/` with 13 sensitive properties sanitised, and the kernel redirects only the target app's `openat` to that copy. **Your own USB debugging is untouched**
- **Partition material disguise** — `OVERLAYFS` and `TMPFS` report as stock read-only when a target app stats `/system`, `/vendor` or `/product`
- **Abstract socket interception** — `AF_UNIX` probes for `@magisk`, `@ksu`, `@zygisk`, `@lsposed`, `@frida` and friends return `-ECONNREFUSED`

The kernel side reuses upstream's supercall dispatcher and stable ABI. No private struct offsets, and it works from 5.10 through 6.18.

## Home screen

- **Bento grid** — cards reorder by drag, and swap between 1×1 / 2×1 / 1×2 / 2×2 at any time
- **Card workshop** — four custom slots with a title and subtitle, four visual styles, four layouts, twelve icons, and a tap action that can run a root shell and echo the output
- **Hero card background** — replace it with your own image, with orientation correction, a dimming slider and a one-tap clear

## Also

- All three AI lab screens (module conflicts, module explainer, package audit) use a braille-dot thinking animation
- The bottom tab bar's opacity and blur now drive every popup menu in the app
- Manager, `ksud` and the kernel are aligned on `v1.2.0` / `10200` / `UAPI-1`

## Versioning

`versionCode = major * 10000 + minor * 100 + patch`, so v1.2.0 is **10200**. The home screen shows `10200-1` (UAPI 1).

> Flashing `init_boot` in LKM mode needs a reboot to take effect. Back up `boot` and `init_boot` first.
