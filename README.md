# Code Execution Timer

Run Python, JavaScript, Java and C++ programs and compare their output and runtime in milliseconds. The web interface pairs a CodeMirror editor with a terminal. Editor integrations are available as source for VS Code and JetBrains IDEs.

![Python Fibonacci example with output and elapsed time](docs/preview.png)

**Run trusted code only on a trusted local machine.** The backend executes programs with access to local resources. The five-second execution timeout limits runtime but provides no security isolation. Keep the service off public networks.

## Run locally

Use Node.js and npm. Install Python 3 for Python, a JDK with `javac` for Java, and `g++` for C++. JavaScript uses Node.js directly.

```sh
git clone https://github.com/Achyuta30/Code-Execution.git
cd Code-Execution
npm run install-all
npm start
```

Open [the editor](http://localhost:3001), choose JavaScript and run `console.log(6 * 7)`. The output should be **42**. Check [server health](http://localhost:3001/health) if the editor cannot connect.

## Implementation

The [Express server](backend/server.js) accepts a language and source code at `POST /run-code`. The [runner](core-engine/runner.js) selects the language implementation. Java and C++ have separate compilation steps. Treat timings as a guide for individual runs because startup costs and machine load can vary.

## Tests

After installing dependencies, run `npm test` from the repository root. Jest discovers the [unit](tests/unit), [integration](tests/integration) and [timing](tests/performance) suites. Install all four language toolchains for full coverage. Sample programs are in [test-workspace](test-workspace).

## Editor integrations

Keep the backend running while using either integration.

- **VS Code** — Put the `code` command on your PATH. Run `npm run dev:vscode` from the root to open an extension development window. Open a sample program and select **Run Code with Timer** in the command palette.
- **JetBrains** — Use a local Gradle 8 installation and JDK 17. Run `npm run build-jetbrains` from the root. Install the ZIP from `extensions/jetbrains/build/distributions/` using **Install Plugin from Disk** in a compatible IDE. See [build.gradle](extensions/jetbrains/build.gradle) for the targeted IDE builds.

[MIT license](LICENSE)
