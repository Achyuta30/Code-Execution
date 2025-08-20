const { spawn } = require('child_process');
const fs = require('fs').promises;
const path = require('path');
const os = require('os');

async function execute(code) {
  const tempDir = os.tmpdir();
  const filename = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}.py`;
  const filepath = path.join(tempDir, filename);
  
  try {
    await fs.writeFile(filepath, code);
    
    const pythonCmd = process.platform === 'win32' ? 'python' : 'python3';
    
    return new Promise((resolve) => {
      const pythonProcess = spawn(pythonCmd, [filepath], {
        timeout: 5000
      });
      const startTime = process.hrtime.bigint();
      
      let stdout = '';
      let stderr = '';
      
      pythonProcess.stdout.on('data', (data) => {
        stdout += data.toString();
      });
      
      pythonProcess.stderr.on('data', (data) => {
        stderr += data.toString();
      });
      
      pythonProcess.on('close', async (code) => {
        const executionTime = Number((process.hrtime.bigint() - startTime) / 1000000n);
        
        try {
          await fs.unlink(filepath);
        } catch (err) {
          // Ignore cleanup errors
        }
        
        if (code !== 0) {
          resolve({
            error: stderr || `Process exited with code ${code}`,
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
      
      pythonProcess.on('error', async (err) => {
        try {
          await fs.unlink(filepath);
        } catch (unlinkErr) {
          // Ignore cleanup errors
        }
        
        if (err.code === 'ENOENT') {
          resolve({
            error: 'Python not found. Install Python and add it to PATH.',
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

module.exports = { execute };