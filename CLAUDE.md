# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 项目概述

单机转盘生成器 (Spin-the-Wheel Generator)，用于创建可离线运行的转盘抽签应用。

## 项目架构

```
zhuanpan/
├── index.html      # Builder（生成器）- 在线配置转盘
├── css/
│   └── style.css   # 样式
├── js/
│   └── app.js      # 生成器逻辑 + 导出模板（Player游玩器嵌入在字符串模板中）
└── requirement.md  # 产品需求文档
```

## 技术栈

- 纯 HTML/CSS/JavaScript（无需框架）
- Canvas API 绘制转盘
- 无需后端，完全客户端运行

## 常用命令

- 直接用浏览器打开 `index.html` 即可预览
- 使用 VS Code 的 Live Server 插件进行热预览

## 核心功能

1. **Builder（生成器）**: 配置转盘标题、选项、权重、主题，预览并导出 HTML 文件
2. **Player（游玩器）**: 导出的独立 HTML，可离线运行，支持编辑和再次导出

## 开发注意事项

- Player 模板通过 `generatePlayerHtml()` 函数生成，嵌入在 app.js 中
- 修改旋转逻辑时需同时修改 Builder 和 Player 两处代码
