class CodeExecutionTimer {
    constructor() {
        this.editor = null;
        this.currentLanguage = 'python';
        this.isRunning = false;
        this.isResizing = false;
        this.init();
    }

    init() {
        this.initializeEditor();
        this.setupEventListeners();
        this.setupResizer();
        this.loadSampleCode();
    }

    initializeEditor() {
        const textarea = document.getElementById('codeEditor');
        this.editor = CodeMirror.fromTextArea(textarea, {
            lineNumbers: true,
            theme: 'material',
            mode: this.getEditorMode(this.currentLanguage),
            autoCloseBrackets: true,
            matchBrackets: true,
            indentUnit: 4,
            indentWithTabs: false,
            lineWrapping: true
        });
    }

    getEditorMode(language) {
        const modes = {
            python: 'python',
            javascript: 'javascript',
            java: 'text/x-java',
            cpp: 'text/x-c++src'
        };
        return modes[language] || 'text';
    }

    setupEventListeners() {
        const runBtn = document.getElementById('runBtn');
        const clearBtn = document.getElementById('clearBtn');
        const languageSelect = document.getElementById('languageSelect');

        runBtn.addEventListener('click', () => this.runCode());
        clearBtn.addEventListener('click', () => this.clearEditor());
        languageSelect.addEventListener('change', (e) => this.changeLanguage(e.target.value));

        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                e.preventDefault();
                this.runCode();
            }
        });
    }

    changeLanguage(language) {
        this.currentLanguage = language;
        this.editor.setOption('mode', this.getEditorMode(language));
        this.loadSampleCode();
    }

    loadSampleCode() {
        const samples = {
            python: `# Fibonacci test in Python
def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n-1) + fibonacci(n-2)

print("Fibonacci sequence:")
for i in range(10):
    print(f"F({i}) = {fibonacci(i)}")`,

            javascript: `// Calculate Fibonacci numbers
function fibonacci(n) {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log("Fibonacci sequence:");
for (let i = 0; i < 10; i++) {
    console.log(\`F(\${i}) = \${fibonacci(i)}\`);
}`,

            java: `// Java version
public class Main {
    public static int fibonacci(int n) {
        if (n <= 1) return n;
        return fibonacci(n - 1) + fibonacci(n - 2);
    }
    
    public static void main(String[] args) {
        System.out.println("Fibonacci sequence:");
        for (int i = 0; i < 10; i++) {
            System.out.println("F(" + i + ") = " + fibonacci(i));
        }
    }
}`,

            cpp: `// C++ version
#include <iostream>
using namespace std;

int fibonacci(int n) {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}

int main() {
    cout << "Fibonacci sequence:" << endl;
    for (int i = 0; i < 10; i++) {
        cout << "F(" << i << ") = " << fibonacci(i) << endl;
    }
    return 0;
}`
        };

        this.editor.setValue(samples[this.currentLanguage] || '');
    }

    clearEditor() {
        this.editor.setValue('');
        this.clearOutput();
    }

    clearOutput() {
        const outputContent = document.getElementById('outputContent');
        const suggestions = document.getElementById('suggestions');
        const executionTime = document.getElementById('executionTime');

        outputContent.innerHTML = '<div class="placeholder">code output will appear here...</div>';
        suggestions.style.display = 'none';
        executionTime.textContent = 'Ready';
        executionTime.className = 'execution-time';
    }

    async runCode() {
        if (this.isRunning) return;

        const code = this.editor.getValue().trim();
        if (!code) {
            this.showError('enter some code to run.');
            return;
        }

        this.isRunning = true;
        this.updateUI(true);

        try {
            const response = await fetch('/run-code', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    language: this.currentLanguage,
                    code: code
                })
            });

            const result = await response.json();
            this.displayResult(result);
        } catch (error) {
            this.showError('Failed to execute code: ' + error.message);
        } finally {
            this.isRunning = false;
            this.updateUI(false);
        }
    }

    updateUI(isRunning) {
        const runBtn = document.getElementById('runBtn');
        const executionTime = document.getElementById('executionTime');

        runBtn.disabled = isRunning;
        runBtn.textContent = isRunning ? 'Running...' : 'Run Code';

        if (isRunning) {
            executionTime.textContent = 'Running...';
            executionTime.className = 'execution-time running';
        }
    }

    displayResult(result) {
        const outputContent = document.getElementById('outputContent');
        const suggestions = document.getElementById('suggestions');
        const suggestionsList = document.getElementById('suggestionsList');
        const executionTime = document.getElementById('executionTime');

        let timeText = `${result.executionTime.toFixed(2)}ms`;
        executionTime.textContent = timeText;
        executionTime.className = result.success ? 'execution-time' : 'execution-time error';

        if (result.success) {
            outputContent.innerHTML = result.output ? 
                `<div class="success-output">${this.escapeHtml(result.output)}</div>` : 
                '<div class="placeholder">Code executed successfully with no output</div>';
        } else {
            outputContent.innerHTML = `
                <div class="error-output">
                    <strong>Error:</strong><br>
                    ${this.escapeHtml(result.error)}
                    ${result.output ? '<br><br><strong>Output:</strong><br>' + this.escapeHtml(result.output) : ''}
                </div>
            `;
        }

        if (result.suggestions && result.suggestions.length > 0) {
            suggestionsList.innerHTML = result.suggestions
                .map(suggestion => `<li>${this.escapeHtml(suggestion)}</li>`)
                .join('');
            suggestions.style.display = 'block';
        } else {
            suggestions.style.display = 'none';
        }
    }

    showError(message) {
        const outputContent = document.getElementById('outputContent');
        const executionTime = document.getElementById('executionTime');

        outputContent.innerHTML = `<div class="error-output"><strong>Error:</strong><br>${this.escapeHtml(message)}</div>`;
        executionTime.textContent = 'Error';
        executionTime.className = 'execution-time error';
    }

    setupResizer() {
        const resizer = document.getElementById('resizer');
        const leftPanel = document.getElementById('leftPanel');
        const rightPanel = document.getElementById('rightPanel');
        const mainLayout = document.querySelector('.main-layout');

        resizer.addEventListener('mousedown', () => {
            this.isResizing = true;
            document.addEventListener('mousemove', this.handleResize);
            document.addEventListener('mouseup', this.stopResize);
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
        });

        this.handleResize = (e) => {
            if (!this.isResizing) return;

            const containerRect = mainLayout.getBoundingClientRect();
            const offsetX = e.clientX - containerRect.left;
            const containerWidth = containerRect.width;
            
            const leftPercentage = (offsetX / containerWidth) * 100;
            const rightPercentage = 100 - leftPercentage;

            if (leftPercentage >= 25 && leftPercentage <= 75) {
                leftPanel.style.flex = `0 0 ${leftPercentage}%`;
                rightPanel.style.flex = `0 0 ${rightPercentage}%`;
            }
        };

        this.stopResize = () => {
            this.isResizing = false;
            document.removeEventListener('mousemove', this.handleResize);
            document.removeEventListener('mouseup', this.stopResize);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
            
            if (this.editor) {
                this.editor.refresh();
            }
        };
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new CodeExecutionTimer();
});