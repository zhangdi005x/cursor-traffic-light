"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.activate = activate;
exports.deactivate = deactivate;
const vscode = __importStar(require("vscode"));
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const os = __importStar(require("os"));
const STATE_FILE = path.join(os.tmpdir(), 'claude-traffic-light');
let previousState = 'yellow';
let isMonitoring = true;
function activate(context) {
    console.log('Cursor Traffic Light extension activated');
    // 读取当前状态
    try {
        previousState = fs.readFileSync(STATE_FILE, 'utf-8').trim();
    }
    catch {
        previousState = 'yellow';
    }
    // 监听编辑器切换
    const editorListener = vscode.window.onDidChangeActiveTextEditor(editor => {
        if (!isMonitoring || !editor)
            return;
        if (isEditConfirmation(editor)) {
            triggerRedLight();
        }
    });
    // 监听可见编辑器变化
    const visibleEditorsListener = vscode.window.onDidChangeVisibleTextEditors(editors => {
        if (!isMonitoring)
            return;
        const hasEditConfirmation = editors.some(e => isEditConfirmation(e));
        if (hasEditConfirmation) {
            triggerRedLight();
        }
        else if (editors.length > 0) {
            // 只有当有编辑器打开时才恢复状态
            restorePreviousState();
        }
    });
    // 监听文档变化（检测 diff 视图）
    const documentListener = vscode.workspace.onDidOpenTextDocument(doc => {
        if (!isMonitoring)
            return;
        // diff 视图的文档通常有特殊的 scheme
        if (doc.uri.scheme === 'diff' || doc.uri.scheme === 'merge') {
            triggerRedLight();
        }
    });
    // 监听文档关闭
    const closeDocListener = vscode.workspace.onDidCloseTextDocument(doc => {
        if (!isMonitoring)
            return;
        if (doc.uri.scheme === 'diff' || doc.uri.scheme === 'merge') {
            // 延迟恢复状态，确保其他 diff 视图也关闭
            setTimeout(() => {
                const visibleEditors = vscode.window.visibleTextEditors;
                const hasDiffView = visibleEditors.some(e => e.document.uri.scheme === 'diff' ||
                    e.document.uri.scheme === 'merge');
                if (!hasDiffView) {
                    restorePreviousState();
                }
            }, 500);
        }
    });
    // 注册命令
    const enableCommand = vscode.commands.registerCommand('cursor-traffic-light.enable', () => {
        isMonitoring = true;
        vscode.window.showInformationMessage('Traffic Light Monitoring Enabled');
    });
    const disableCommand = vscode.commands.registerCommand('cursor-traffic-light.disable', () => {
        isMonitoring = false;
        restorePreviousState();
        vscode.window.showInformationMessage('Traffic Light Monitoring Disabled');
    });
    context.subscriptions.push(editorListener, visibleEditorsListener, documentListener, closeDocListener, enableCommand, disableCommand);
}
function isEditConfirmation(editor) {
    // 检测是否为编辑确认相关的视图
    const doc = editor.document;
    // 检查是否为 diff 视图
    if (doc.uri.scheme === 'diff' || doc.uri.scheme === 'merge') {
        return true;
    }
    // 检查文档标题是否包含特定关键词
    const fileName = path.basename(doc.fileName);
    if (fileName.includes('input') || fileName.includes('Untitled')) {
        // 这可能是 Cursor 的临时编辑确认文件
        return true;
    }
    // 检查是否有多个编辑器打开（编辑确认通常会打开新编辑器）
    const visibleEditors = vscode.window.visibleTextEditors;
    if (visibleEditors.length > 1) {
        // 检查是否有 diff 编辑器
        const hasDiffEditor = visibleEditors.some(e => e.document.uri.scheme === 'diff' ||
            e.viewColumn === undefined);
        if (hasDiffEditor) {
            return true;
        }
    }
    return false;
}
function triggerRedLight() {
    if (previousState !== 'red') {
        // 保存当前状态
        try {
            const currentState = fs.readFileSync(STATE_FILE, 'utf-8').trim();
            if (currentState !== 'red') {
                previousState = currentState;
            }
        }
        catch { }
        // 写入红灯状态
        try {
            fs.writeFileSync(STATE_FILE, 'red', 'utf-8');
            console.log('Traffic Light: Red (Edit Confirmation)');
        }
        catch (err) {
            console.error('Failed to write state file:', err);
        }
    }
}
function restorePreviousState() {
    if (previousState !== 'red') {
        try {
            fs.writeFileSync(STATE_FILE, previousState, 'utf-8');
            console.log('Traffic Light: Restored to', previousState);
        }
        catch (err) {
            console.error('Failed to restore state:', err);
        }
    }
}
function deactivate() {
    restorePreviousState();
}
//# sourceMappingURL=extension.js.map