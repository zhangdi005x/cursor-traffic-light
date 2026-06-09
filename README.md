# Cursor Traffic Light 🚦

Cursor IDE 扩展：检测 AI 编辑确认弹窗，触发红绿灯状态指示。

## 功能

当 Cursor 弹出 **"Do you want to make this edit?"** 编辑确认弹窗时，自动将桌面红绿灯切换为 🔴 红灯。

## 安装

### 方式一：从 VSIX 安装
1. 下载 `cursor-traffic-light-1.0.0.vsix`
2. 打开 Cursor → 扩展 → `...` → 从 VSIX 安装
3. 重启 Cursor

### 方式二：手动安装
将整个扩展文件夹复制到：
```
%USERPROFILE%\.cursor\extensions\zhangdi005x.cursor-traffic-light-1.0.0\
```

## 使用

1. 安装扩展后重启 Cursor
2. 当 Cursor AI 生成代码编辑时，会弹出确认弹窗
3. 此时红绿灯自动切换为 🔴 红灯
4. 确认/取消后恢复之前的灯色

## 管理命令

在 Cursor 命令面板（`Ctrl+Shift+P`）中：
- `Enable Traffic Light Monitoring` - 启用监控
- `Disable Traffic Light Monitoring` - 禁用监控

## 配合使用

本扩展需配合 [cc-traffic-light](https://github.com/zhangdi005x/cc-traffic-light) 桌面红绿灯应用使用。

## 技术栈

- VS Code Extension API
- TypeScript
- 状态文件通信：`%TEMP%\claude-traffic-light`

## 许可证

MIT
