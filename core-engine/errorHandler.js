const { getSuggestions } = require('./aiSuggester');

function handleError(language, errorMessage) {
  if (!errorMessage) {
    return [];
  }
  
  const suggestions = getSuggestions(language, errorMessage);
  return suggestions;
}

module.exports = { handleError };