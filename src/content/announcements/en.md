---
id: v1-beta
date: 2026-11-30
title: v1.0.0-beta is out
---

## What this release is

XenonSU is a **COUI rebuild** of KernelSU: the kernel side is untouched, and the
entire manager interface is drawn with the ColorOS 17 component library.

- Kernel interface, module format and `su` behave exactly as upstream
- Corners, spacing and motion follow ColorOS 17
- The accent colour follows the launcher icon

## Upgrading

Install over the existing build. A kernel you have already flashed **does not
need to be re-flashed**.

> Back up your current `boot` image first. A patch that boots is not a recovery
> plan.

## Known limitations

| Item | Status |
| --- | --- |
| LKM mode below Android 12 | Not supported |
| Non-GKI kernels | Needs a port |

See [installation](/en/docs/guide/installation) for details.
