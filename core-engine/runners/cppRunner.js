const { spawn } = require('child_process');
const fs = require('fs').promises;
const path = require('path');
const os = require('os');

async function execute(code) {
  const tempDir = os.tmpdir();
  const filename = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.cpp`;
  const filepath = path.join(tempDir, filename);
  const exeName = path.join(tempDir, filename.replace('.cpp', process.platform === 'win32' ? '.exe' : ''));
  
  try {
    await fs.writeFile(filepath, code);
    
    return new Promise((resolve) => {
      const compiler = process.platform === 'win32' ? 'g++' : 'g++';
      
      const compileProcess = spawn(compiler, [filepath, '-o', exeName, '-O2'], {
        timeout: 10000
      });
      
      let compileError = '';
      
      compileProcess.stderr.on('data', (data) => {
        compileError += data.toString();
      });
      
      compileProcess.on('close', (code) => {
        
        if (code !== 0) {
          cleanup(filepath, exeName);
          resolve({
            error: compileError || `Compilation failed with exit code ${code}`,
            output: '',
            executionTime: 0
          });
          return;
        }
        
        const runProcess = spawn(exeName, [], {
          timeout: 5000
        });
        const runStartTime = process.hrtime.bigint();
        
        let stdout = '';
        let stderr = '';
        
        runProcess.stdout.on('data', (data) => {
          stdout += data.toString();
        });
        
        runProcess.stderr.on('data', (data) => {
          stderr += data.toString();
        });
        
        runProcess.on('close', (exitCode) => {
          const executionTime = Number((process.hrtime.bigint() - runStartTime) / 1000000n);
          cleanup(filepath, exeName);
          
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
        
        runProcess.on('error', (err) => {
          cleanup(filepath, exeName);
          resolve({
            error: err.message,
            output: '',
            executionTime: Number((process.hrtime.bigint() - runStartTime) / 1000000n)
          });
        });
      });
      
      compileProcess.on('error', (err) => {
        cleanup(filepath, exeName);
        if (err.code === 'ENOENT') {
          resolve({
            error: 'C++ compiler (g++) not found. install a C++ compiler and add it to PATH.',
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

async function cleanup(sourcePath, exePath) {
  try {
    await fs.unlink(sourcePath);
    await fs.unlink(exePath);
  } catch (err) {
    // Ignore cleanup errors
  }
}

module.exports = { execute };