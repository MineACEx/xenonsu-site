---
id: v1-1-0
date: 2026-12-03
title: v1.1.0 已发布
---

## 这一版加了什么

四块新东西：**AI 实验室**、**翻译**、**配置备份**、**分区备份**。内核与用户态仍是 KernelSU 那一套，已装模块无需改动。

## AI 实验室

设置页新增入口，自带免费模型通道，不填 key 就能用。

- **模块冲突判断** —— 读你装的模块，指出哪两个在同一个属性上打架，给出评分与建议
- **模块作用解释** —— 让模型读模块的脚本和文件，用人话讲清它做了什么
- 供应商可换：支持自定义 base URL、key 与模型，兼容 OpenAI Chat / Responses 与 Anthropic Messages
- 工具调用按白名单只读，`-i` / `--in-place` 一律拒绝

## 翻译

模块页、模块仓库、App Profile 模板页三处翻译按钮。只翻描述，专有名词保留原文——`Open` 译成「打开」，`OpenAI` 保持 `OpenAI`。

## 备份

- **配置备份**：导入导出整份配置
- **分区备份**：boot / init_boot / vendor_boot / dtbo / vbmeta / persist 可勾选，A/B 槽位可选，写后校验字节数防截断

> LKM 刷入 `init_boot` 后必须重启才生效。刷之前请备份 `boot` 与 `init_boot`。

## 版本号

`versionCode = major * 10000 + minor * 100 + patch`，所以 v1.1.0 是 **10100**。主页显示 `10100-6`（UAPI 6）。
