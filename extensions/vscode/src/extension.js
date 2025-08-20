const vscode = require('vscode');
const https = require('https');
const http = require('http');

function activate(context) {
    console.log('Code Execution Timer extension is active!');

    let disposable = vscode.commands.registerCommand('code-execution-timer.runCode', async function () {
        const editor = vscode.window.activeTextEditor;
        
        if (!editor) {
            vscode.window.showErrorMessage('No active editor found');
            return;
        }

        const document = editor.document;
        const selection = editor.selection;
        const code = selection.isEmpty ? document.getText() : document.getText(selection);
        
        if (!code.trim()) {
            vscode.window.showErrorMessage('No code to execute');
            return;
        }

        const language = getLanguageFromFileName(document.fileName, document.languageId);
        
        if (!language) {
            vscode.window.showErrorMessage(`Unsupported language: ${document.languageId}`);
            return;
        }

        const config = vscode.workspace.getConfiguration('codeExecutionTimer');
        const serverUrl = config.get('serverUrl', 'http://localhost:3001');

        vscode.window.withProgress({
            location: vscode.ProgressLocation.Notification,
            title: "Executing code...",
            cancellable: false
        }, async (progress) => {
            try {
                const result = await executeCode(serverUrl, language, code);
                showResult(result);
            } catch (error) {
                vscode.window.showErrorMessage(`Execution failed: ${error.message}`);
            }
        });
    });

    context.subscriptions.push(disposable);
}

function getLanguageFromFileName(fileName, languageId) {
    const languageMap = {
        'python': 'python',
        'javascript': 'javascript',
        'typescript': 'javascript',
        'java': 'java',
        'cpp': 'cpp',
        'c': 'cpp'
    };

    if (languageMap[languageId]) {
        return languageMap[languageId];
    }

    const extension = fileName.split('.').pop().toLowerCase();
    const extensionMap = {
        'py': 'python',
        'js': 'javascript',
        'ts': 'javascript',
        'java': 'java',
        'cpp': 'cpp',
        'cc': 'cpp',
        'cxx': 'cpp',
        'c': 'cpp'
    };

    return extensionMap[extension] || null;
}

function executeCode(serverUrl, language, code) {
    return new Promise((resolve, reject) => {
        const url = new URL('/run-code', serverUrl);
        const client = url.protocol === 'https:' ? https : http;
        
        const postData = JSON.stringify({
            language: language,
            code: code
        });

        const options = {
            hostname: url.hostname,
            port: url.port,
            path: url.pathname,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(postData)
            }
        };

        const req = client.request(options, (res) => {
            let data = '';

            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                try {
                    const result = JSON.parse(data);
                    resolve(result);
                } catch (error) {
                    reject(new Error('Invalid response from server'));
                }
            });
        });

        req.on('error', (error) => {
            reject(error);
        });

        req.write(postData);
        req.end();
    });
}

function showResult(result) {
    const outputChannel = vscode.window.createOutputChannel('Code Execution Timer');
    outputChannel.clear();
    
    outputChannel.appendLine(`Execution Time: ${result.executionTime.toFixed(2)}ms`);
    outputChannel.appendLine('');

    if (result.success) {
        outputChannel.appendLine('✅ Execution successful');
        if (result.output) {
            outputChannel.appendLine('Output:');
            outputChannel.appendLine(result.output);
        }
    } else {
        outputChannel.appendLine('❌ Execution failed');
        outputChannel.appendLine('Error:');
        outputChannel.appendLine(result.error);
        
        if (result.output) {
            outputChannel.appendLine('');
            outputChannel.appendLine('Output:');
            outputChannel.appendLine(result.output);
        }
    }

    if (result.suggestions && result.suggestions.length > 0) {
        outputChannel.appendLine('');
        outputChannel.appendLine('💡 Suggestions:');
        result.suggestions.forEach((suggestion, index) => {
            outputChannel.appendLine(`${index + 1}. ${suggestion}`);
        });
    }

    outputChannel.show();
}

function deactivate() {}

module.exports = {
    activate,
    deactivate
};