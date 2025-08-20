const errorPatterns = {
  python: [
    {
      pattern: /NameError: name '(.+)' is not defined/,
      suggestion: (match) => `'${match[1]}' isn't defined. Typo or forgot to declare it?`
    },
    {
      pattern: /SyntaxError: (.+)/,
      suggestion: (match) => `Syntax error: ${match[1]}. Check brackets, colons, and spacing.`
    },
    {
      pattern: /IndentationError: (.+)/,
      suggestion: (match) => `Indentation error: ${match[1]}. Python wants consistent spacing - use 4 spaces.`
    },
    {
      pattern: /TypeError: (.+)/,
      suggestion: (match) => `Type error: ${match[1]}. Mixing strings and numbers maybe?`
    },
    {
      pattern: /ImportError: No module named '(.+)'/,
      suggestion: (match) => `Can't find '${match[1]}' module. Try: pip install ${match[1]}`
    },
    {
      pattern: /ModuleNotFoundError: No module named '(.+)'/,
      suggestion: (match) => `Can't find '${match[1]}' module. Try: pip install ${match[1]}`
    },
    {
      pattern: /IndexError: list index out of range/,
      suggestion: () => `Trying to access list item that doesn't exist. Check list length first.`
    },
    {
      pattern: /IndexError: string index out of range/,
      suggestion: () => `Trying to access character past end of string. Check len() first.`
    },
    {
      pattern: /KeyError: '(.+)'/,
      suggestion: (match) => `Key '${match[1]}' not in dict. Use .get() or check if key exists.`
    },
    {
      pattern: /ZeroDivisionError/,
      suggestion: () => `Dividing by zero! Check denominator first.`
    }
  ],
  javascript: [
    {
      pattern: /ReferenceError: (.+) is not defined/,
      suggestion: (match) => `${match[1]} not defined. Forgot to declare it or typo?`
    },
    {
      pattern: /SyntaxError: Unexpected token '(.+)'/,
      suggestion: (match) => `Unexpected '${match[1]}'. Missing brackets, commas, or extra chars?`
    },
    {
      pattern: /SyntaxError: (.+)/,
      suggestion: (match) => `Syntax error: ${match[1]}. Missing brackets, semicolons, or quotes?`
    },
    {
      pattern: /TypeError: (.+) is not a function/,
      suggestion: (match) => `${match[1]} isn't a function. Wrong thing or not defined?`
    },
    {
      pattern: /TypeError: Cannot read property '(.+)' of undefined/,
      suggestion: (match) => `Property '${match[1]}' doesn't exist - object is undefined. Check if object exists.`
    },
    {
      pattern: /TypeError: Cannot read properties of undefined \(reading '(.+)'\)/,
      suggestion: (match) => `Property '${match[1]}' doesn't exist - object is undefined. Try ?.${match[1]} or check first.`
    },
    {
      pattern: /TypeError: Cannot read properties of null \(reading '(.+)'\)/,
      suggestion: (match) => `Property '${match[1]}' doesn't exist - object is null. Add null check.`
    }
  ],
  java: [
    {
      pattern: /error: cannot find symbol\s+symbol:\s+variable (.+)/,
      suggestion: (match) => `Variable '${match[1]}' not found. Check spelling or declare it.`
    },
    {
      pattern: /error: cannot find symbol\s+symbol:\s+method (.+)/,
      suggestion: (match) => `Method '${match[1]}' not found. Check spelling or imports.`
    },
    {
      pattern: /error: cannot find symbol/,
      suggestion: () => `Symbol not found. Check typos or missing imports.`
    },
    {
      pattern: /error: ';' expected/,
      suggestion: () => `Missing semicolon. Java needs ; at end of statements.`
    },
    {
      pattern: /error: '\}' expected/,
      suggestion: () => `Missing closing brace }. Check if brackets match.`
    },
    {
      pattern: /ArrayIndexOutOfBoundsException: Index (.+) out of bounds for length (.+)/,
      suggestion: (match) => `Array index ${match[1]} too big for length ${match[2]}. Arrays start at 0!`
    },
    {
      pattern: /ArrayIndexOutOfBoundsException/,
      suggestion: () => `Array index out of bounds. Index should be 0 to array.length-1.`
    },
    {
      pattern: /NullPointerException/,
      suggestion: () => `Something is null. Check if objects are initialized before use.`
    },
    {
      pattern: /class (.+) is public, should be declared in a file named (.+)\.java/,
      suggestion: (match) => `Public class ${match[1]} must be in file ${match[2]}.java. Rename file or make class non-public.`
    },
    {
      pattern: /NumberFormatException/,
      suggestion: () => `Can't convert string to number. String needs valid digits.`
    }
  ],
  cpp: [
    {
      pattern: /error: '(.+)' was not declared in this scope/,
      suggestion: (match) => `'${match[1]}' not declared. Check typos, includes, or declare it.`
    },
    {
      pattern: /error: expected '(.+)' before/,
      suggestion: (match) => `Expected '${match[1]}'. Check syntax, brackets, semicolons.`
    },
    {
      pattern: /fatal error: (.+): No such file or directory/,
      suggestion: (match) => `Header ${match[1]} not found. Check path or install libraries.`
    },
    {
      pattern: /error: (.+) does not name a type/,
      suggestion: (match) => `${match[1]} not recognized as type. Check spelling or includes.`
    },
    {
      pattern: /undefined reference to `(.+)'/,
      suggestion: (match) => `Undefined reference to ${match[1]}. Link libraries or implement function.`
    }
  ]
};

const generalSuggestions = {
  python: [
    "Check indentation - Python is picky about spacing",
    "Check variable names for typos",
    "Missing module? Try 'pip install <package-name>'"
  ],
  javascript: [
    "Missing semicolons or brackets?",
    "Did you declare variables with let/const/var?",
    "Try console.log() to see what's happening"
  ],
  java: [
    "Class name should match filename",
    "Check imports at the top",
    "Try wrapping risky code in try-catch"
  ],
  cpp: [
    "Did you #include the right headers?",
    "Variables need declaring before use",
    "Count brackets - they need to match"
  ]
};

function getSuggestions(language, errorMessage) {
  const patterns = errorPatterns[language] || [];
  const suggestions = [];
  
  for (const pattern of patterns) {
    const match = errorMessage.match(pattern.pattern);
    if (match) {
      suggestions.push(pattern.suggestion(match));
      break;
    }
  }
  
  if (suggestions.length === 0) {
    const general = generalSuggestions[language] || [];
    suggestions.push(...general.slice(0, 2));
  }
  
  return suggestions;
}

module.exports = { getSuggestions };