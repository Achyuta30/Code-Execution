const pythonRunner = require('./runners/pythonRunner');
const jsRunner = require('./runners/jsRunner');
const javaRunner = require('./runners/javaRunner');
const cppRunner = require('./runners/cppRunner');
const { handleError } = require('./errorHandler');

const runners = {
  python: pythonRunner,
  javascript: jsRunner,
  java: javaRunner,
  cpp: cppRunner
};

async function executeCode(language, code) {
  const normalizedLang = language.toLowerCase();
  const runner = runners[normalizedLang];
  
  if (!runner) {
    return {
      error: `Unsupported language: ${language}`,
      output: '',
      suggestions: [`Supported languages are: ${Object.keys(runners).join(', ')}`]
    };
  }

  try {
    const result = await runner.execute(code);
    
    if (result.error) {
      const suggestions = handleError(normalizedLang, result.error);
      return {
        ...result,
        suggestions
      };
    }
    
    return result;
  } catch (error) {
    const suggestions = handleError(normalizedLang, error.message);
    return {
      error: error.message,
      output: '',
      suggestions
    };
  }
}

module.exports = { executeCode };