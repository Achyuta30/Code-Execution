# Code Execution Timer

A lightweight, cross-platform tool for measuring code execution performance across multiple programming languages. Get precise timing metrics and intelligent error suggestions to optimize your development workflow.

## Features

- **Multi-language support**: Execute Python, JavaScript, Java, and C++ code snippets
- **High-precision timing**: Accurate execution time measurement down to milliseconds
- **Smart error analysis**: Intelligent suggestions when your code encounters issues
- **Cross-platform compatibility**: Works seamlessly on Windows, macOS, and Linux
- **Multiple interfaces**: Browser-based UI, VS Code extension, and JetBrains plugin
- **Safe execution**: Isolated process execution with configurable timeouts
- **Zero configuration**: Works out of the box with minimal setup

## Quick Start

### Prerequisites

Ensure you have the following installed:
- Node.js 16 or higher
- Language runtimes for your target languages:
  - Python: `python3`
  - Java: `java` and `javac`
  - C++: `g++` compiler
  - JavaScript: Built-in with Node.js

### Installation

Clone the repository and install dependencies:

git clone https://github.com/Achyuta30/code-execution.git
cd code-execution-timer
npm run install-all

### Launch the Application

Start the backend server:

npm start

Open your browser and navigate to http://localhost:3001 to access the web interface.

## 🔌 Editor Extensions

### VS Code Extension

Install the VS Code extension for seamless integration:

cd extensions/vscode
code --install-extension .

**Usage**: Press `Ctrl+Shift+R` (or `Cmd+Shift+R` on macOS) to execute the current file or selected code.

### JetBrains Plugin

Build and install the JetBrains plugin:

cd extensions/jetbrains
./gradlew buildPlugin

Install the generated ZIP file from `build/distributions/` in your JetBrains IDE (IntelliJ IDEA, PyCharm, WebStorm, etc.).

##  Development

### Running in Development Mode

Start the backend server in development mode:

npm run dev

### Testing Extensions

**VS Code Extension**:
npm run dev:vscode

**JetBrains Plugin**:
cd extensions/jetbrains
./gradlew runIde

### Project Architecture

├── backend/              # Express.js API server
├── frontend/             # Web-based user interface
├── core-engine/          # Language-specific execution runners
│   └── runners/          # Individual language handlers
├── extensions/
│   ├── vscode/           # VS Code extension source
│   └── jetbrains/        # JetBrains plugin source
├── test-workspace/       # Sample code files for testing
└── docs/                 # Documentation and guides

##  How It Works

The application follows a client-server architecture:

1. **Frontend clients** (web UI, VS Code, JetBrains) send code execution requests
2. **Backend API** receives requests and routes them to appropriate language runners
3. **Execution runners** create isolated processes for safe code execution
4. **Results** including timing data and output are returned to the client
5. **Error analysis** provides contextual suggestions for common issues

### Security Features

- Process isolation with configurable timeouts
- Temporary file cleanup after execution
- No persistent code storage
- Sandboxed execution environment

##  Performance Metrics

The tool provides accurate timing measurements by:
- Using high-resolution timers (`process.hrtime.bigint()`)
- Measuring actual execution time (excluding compilation for compiled languages)
- Accounting for JVM startup overhead in Java measurements
- Providing sub-millisecond precision with 2 decimal places

##  Contributing

We welcome contributions! Please feel free to submit pull requests, report bugs, or suggest new features.

### Development Setup

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes and test thoroughly
4. Submit a pull request with a clear description

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

If you encounter any issues or have questions:
- Check the troubleshooting section in our documentation
- Open an issue on GitHub
- Review existing discussions and solutions

##  Version History

- **v1.0.0**: Initial release with multi-language support
- **v1.1.0**: Added VS Code extension
- **v1.2.0**: JetBrains plugin support
- **v1.3.0**: Enhanced timing precision and error suggestions