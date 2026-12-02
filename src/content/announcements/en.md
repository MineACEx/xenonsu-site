---
id: v1-1-0
date: 2026-12-03
title: v1.1.0 is out
---

## What this release adds

Four new things: an **AI lab**, **translation**, **config backup** and **partition backup**. The kernel and userspace are still KernelSU's, so installed modules need no changes.

## AI lab

A new entry in Settings with a built-in free channel — no key required.

- **Module conflict report** — reads what you have installed and names the pair fighting over the same property, with a score and advice
- **Module explainer** — the model reads a module's scripts and files and explains what it does
- Bring your own provider: custom base URL, key and model, compatible with OpenAI Chat / Responses and Anthropic Messages
- Tool calls are read-only against a whitelist; `-i` / `--in-place` is always refused

## Translation

Three buttons: module cards, the module repository, and the App Profile template page. Only descriptions are translated, and proper nouns stay as written — `Open` becomes "打开", `OpenAI` stays `OpenAI`.

## Backup

- **Config backup** — export and import the whole configuration
- **Partition backup** — pick any of boot / init_boot / vendor_boot / dtbo / vbmeta / persist, choose the A/B slot, then verify the byte count so a truncated write cannot pass

> Flashing `init_boot` in LKM mode needs a reboot to take effect. Back up `boot` and `init_boot` first.

## Versioning

`versionCode = major * 10000 + minor * 100 + patch`, so v1.1.0 is **10100**. The home screen shows `10100-6` (UAPI 6).
