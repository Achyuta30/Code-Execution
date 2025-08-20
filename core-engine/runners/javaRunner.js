const { spawn } = require('child_process');
const fs = require('fs').promises;
const path = require('path');
const os = require('os');

async function execute(code) {
  const tempDir = os.tmpdir();
  const className = extractClassName(code) || 'Main';
  const filename = `${className}.java`;
  const filepath = path.join(tempDir, filename);
  
  try {
    await fs.writeFile(filepath, code);
    
    return new Promise((resolve) => {
      const startTime = process.hrtime.bigint();
      
      const javacProcess = spawn('javac', [filepath, '-nowarn'], {
        timeout: 8000
      });
      
      let compileError = '';
      
      javacProcess.stderr.on('data', (data) => {
        compileError += data.toString();
      });
      
      javacProcess.on('close', (code) => {
        if (code !== 0) {
          cleanup(tempDir, className);
          resolve({
            error: compileError || `Compilation failed with exit code ${code}`,
            output: '',
            executionTime: Math.round(Number(process.hrtime.bigint() - startTime) / 1000000)
          });
          return;
        }
        
        const javaProcess = spawn('java', ['-cp', tempDir, className], {
          timeout: 5000
        });
        
        let runStartTime;
        let stdout = '';
        let stderr = '';
        
        javaProcess.stdout.on('data', (data) => {
          if (!runStartTime) runStartTime = process.hrtime.bigint();
          stdout += data.toString();
        });
        
        javaProcess.stderr.on('data', (data) => {
          if (!runStartTime) runStartTime = process.hrtime.bigint();
          stderr += data.toString();
        });
        
        javaProcess.on('close', (exitCode) => {
          const executionTime = runStartTime ? Number((process.hrtime.bigint() - runStartTime) / 1000000n) : 0;
          cleanup(tempDir, className);
          
          if (exitCode !== 0) {
            resolve({
              error: stderr || `Process exited with code ${exitCode}`,
              output: stdout,
              executionTime
            });
          } else {
            resolve({
              output: stdout,
              error: '',
              executionTime
            });
          }
        });
        
        javaProcess.on('error', (err) => {
          cleanup(tempDir, className);
          resolve({
            error: err.message,
            output: '',
            executionTime: Math.round(Number(process.hrtime.bigint() - startTime) / 1000000)
          });
        });
      });
      
      javacProcess.on('error', (err) => {
        cleanup(tempDir, className);
        if (err.code === 'ENOENT') {
          resolve({
            error: 'Java compiler (javac) not found. Install JDK and add it to PATH.',
            output: '',
            executionTime: 0
          });
        } else {
          resolve({
            error: err.message,
            output: '',
            executionTime: 0
          });
        }
      });
    });
  } catch (error) {
    return {
      error: error.message,
      output: '',
      executionTime: 0
    };
  }
}

function extractClassName(code) {
  const classMatch = code.match(/public\s+class\s+(\w+)/);
  return classMatch ? classMatch[1] : null;
}

async function cleanup(tempDir, className) {
  try {
    await fs.unlink(path.join(tempDir, `${className}.java`));
    await fs.unlink(path.join(tempDir, `${className}.class`));
  } catch (err) {
    // Ignore cleanup errors
  }
}

module.exports = { execute };