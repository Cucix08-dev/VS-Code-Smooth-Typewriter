import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

const MARKER_START = '/* --- SMOOTH-TYPEWRITER-START --- */';
const MARKER_END = '/* --- SMOOTH-TYPEWRITER-END --- */';

export function activate(context: vscode.ExtensionContext) {
    applyAllSettings(false);

    const configListener = vscode.workspace.onDidChangeConfiguration(e => {
        if (e.affectsConfiguration('smoothTypewriter')) {
            const needsReload = e.affectsConfiguration('smoothTypewriter.cursorColor') ||
                                e.affectsConfiguration('smoothTypewriter.glowColor') ||
                                e.affectsConfiguration('smoothTypewriter.glowAnimation') ||
                                e.affectsConfiguration('smoothTypewriter.glowIntensity') ||
                                e.affectsConfiguration('smoothTypewriter.enabled');
            applyAllSettings(needsReload);
        }
    });

    const selectionListener = vscode.window.onDidChangeTextEditorSelection(e => {
        const config = vscode.workspace.getConfiguration('smoothTypewriter');
        if (config.get<boolean>('enabled') && config.get<boolean>('typewriterCenterMode')) {
            const editor = e.textEditor;
            if (editor && e.selections.length > 0) {
                const line = e.selections[0].active.line;
                const range = new vscode.Range(line, 0, line, 0);
                editor.revealRange(range, vscode.TextEditorRevealType.InCenter);
            }
        }
    });

    const applyCmd = vscode.commands.registerCommand('smooth-typewriter.applyGlow', () => {
        applyAllSettings(true);
    });

    const removeCmd = vscode.commands.registerCommand('smooth-typewriter.removeGlow', () => {
        injectCSS('');
        vscode.window.showInformationMessage('Smooth TypeWriter: Stile CSS rimosso. Riavvia VS Code per completare.');
    });

    context.subscriptions.push(configListener, selectionListener, applyCmd, removeCmd);
}

async function applyAllSettings(promptReload: boolean) {
    const config = vscode.workspace.getConfiguration('smoothTypewriter');
    const enabled = config.get<boolean>('enabled', true);
    const style = config.get<string>('cursorStyle', 'line');
    const cursorColor = config.get<string>('cursorColor', '#ffffff');
    const glowColor = config.get<string>('glowColor', '#009dff');
    const width = config.get<number>('cursorWidth', 2);
    const animation = config.get<string>('glowAnimation', 'pulse');
    const intensity = config.get<number>('glowIntensity', 15);

    const editorConfig = vscode.workspace.getConfiguration('editor');
    const workbenchConfig = vscode.workspace.getConfiguration('workbench');

    if (!enabled) {
        injectCSS('');
        return;
    }

    await editorConfig.update('cursorStyle', style, vscode.ConfigurationTarget.Global);
    await editorConfig.update('cursorWidth', width, vscode.ConfigurationTarget.Global);
    await editorConfig.update('cursorSmoothCaretAnimation', 'on', vscode.ConfigurationTarget.Global);
    await editorConfig.update('cursorBlinking', animation === 'none' ? 'phase' : 'solid', vscode.ConfigurationTarget.Global);

    const currentColors = workbenchConfig.get<Record<string, string>>('colorCustomizations') || {};
    await workbenchConfig.update('colorCustomizations', {
        ...currentColors,
        'editorCursor.foreground': cursorColor
    }, vscode.ConfigurationTarget.Global);

    const css = buildGlowCSS(cursorColor, glowColor, animation, intensity);
    const success = injectCSS(css);

    if (success && promptReload) {
        const choice = await vscode.window.showInformationMessage(
            'Smooth TypeWriter: Stile aggiornato! Ricarica la finestra per vedere il nuovo glow.',
            'Ricarica Ora'
        );
        if (choice === 'Ricarica Ora') {
            vscode.commands.executeCommand('workbench.action.reloadWindow');
        }
    }
}

function buildGlowCSS(cursorColor: string, glowColor: string, animation: string, intensity: number): string {
    const half = Math.round(intensity * 0.6);
    const double = intensity * 2;

    const animationRule = animation === 'pulse'
        ? `
        @keyframes stw-pulse {
            0%, 100% { box-shadow: 0 0 ${half}px ${glowColor}, 0 0 ${intensity}px ${glowColor} !important; }
            50% { box-shadow: 0 0 ${intensity}px ${glowColor}, 0 0 ${double}px ${glowColor} !important; }
        }
        `
        : '';

    let cursorShadow = '';
    if (animation === 'pulse') {
        cursorShadow = `animation: stw-pulse 2s infinite ease-in-out !important;`;
    } else if (animation === 'static') {
        cursorShadow = `box-shadow: 0 0 ${half}px ${glowColor}, 0 0 ${intensity}px ${glowColor} !important;`;
    }

    return `
        ${MARKER_START}
        ${animationRule}
        .monaco-editor .cursors-layer,
        .monaco-editor .overflow-guard {
            overflow: visible !important;
        }
        .monaco-editor .cursors-layer .cursor {
            background-color: ${cursorColor} !important;
            ${cursorShadow}
            transition: all 80ms ease-out !important;
        }
        ${MARKER_END}
    `;
}

function injectCSS(newCssBlock: string): boolean {
    try {
        const appRoot = vscode.env.appRoot;
        const cssPath = path.join(appRoot, 'out', 'vs', 'workbench', 'workbench.desktop.main.css');

        if (!fs.existsSync(cssPath)) {
            vscode.window.showErrorMessage('Smooth TypeWriter: File CSS di sistema non trovato.');
            return false;
        }

        let content = fs.readFileSync(cssPath, 'utf8');

        const regex = new RegExp(`\\/\\* --- SMOOTH-TYPEWRITER-START --- \\*\\/[\\s\\S]*?\\/\\* --- SMOOTH-TYPEWRITER-END --- \\*\\/`, 'g');
        content = content.replace(regex, '').trim();

        if (newCssBlock) {
            content += '\n' + newCssBlock;
        }

        fs.writeFileSync(cssPath, content, 'utf8');
        return true;
    } catch (err: any) {
        vscode.window.showErrorMessage(
            'Smooth TypeWriter: Permessi insufficienti per applicare il glow. Avvia VS Code come Amministratore una volta e riprova.'
        );
        return false;
    }
}

export function deactivate() {}
