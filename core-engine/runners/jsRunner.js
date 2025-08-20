const vm = require('vm');

async function execute(code) {
  const startTime = process.hrtime.bigint();
  try {
    let output = '';
    const originalLog = console.log;
    const originalError = console.error;
    
    const mockConsole = {
      log: (...args) => {
        output += args.map(arg => 
          typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
        ).join(' ') + '\n';
      },
      error: (...args) => {
        output += 'ERROR: ' + args.map(arg => 
          typeof arg === 'object' ? JSON.stringify(arg, null, 2) : String(arg)
        ).join(' ') + '\n';
      }
    };
    
    const context = vm.createContext({
      console: mockConsole,
      setTimeout,
      setInterval,
      clearTimeout,
      clearInterval,
      Buffer,
      process: {
        env: process.env,
        platform: process.platform
      }
    });
    
    const result = vm.runInContext(code, context, {
      timeout: 5000,
      displayErrors: true
    });
    
    const executionTime = Number((process.hrtime.bigint() - startTime) / 1000000n);
    
    if (result !== undefined && output.trim() === '') {
      output = String(result) + '\n';
    }
    
    return {
      output: output || '',
      error: '',
      executionTime
    };
  } catch (error) {
    const executionTime = Number((process.hrtime.bigint() - startTime) / 1000000n);
    
    return {
      error: error.message,
      output: '',
      executionTime
    };
  }
}

module.exports = { execute };