const { getSuggestions } = require('../../core-engine/aiSuggester');

describe('AI Suggester', () => {
  describe('Python Suggestions', () => {
    test('suggests fix for NameError', () => {
      const error = "NameError: name 'undefined_var' is not defined";
      const suggestions = getSuggestions('python', error);
      
      expect(suggestions).toHaveLength(1);
      expect(suggestions[0]).toContain("undefined_var");
      expect(suggestions[0]).toContain("doesn't exist");
    });

    test('suggests fix for SyntaxError', () => {
      const error = "SyntaxError: invalid syntax";
      const suggestions = getSuggestions('python', error);
      
      expect(suggestions).toHaveLength(1);
      expect(suggestions[0]).toContain("Syntax error");
      expect(suggestions[0]).toContain("brackets");
    });

    test('suggests fix for IndentationError', () => {
      const error = "IndentationError: expected an indented block";
      const suggestions = getSuggestions('python', error);
      
      expect(suggestions).toHaveLength(1);
      expect(suggestions[0]).toContain("Indentation error");
      expect(suggestions[0]).toContain("4 spaces");
    });

    test('suggests fix for ZeroDivisionError', () => {
      const error = "ZeroDivisionError: division by zero";
      const suggestions = getSuggestions('python', error);
      
      expect(suggestions).toHaveLength(1);
      expect(suggestions[0]).toContain("dividing by zero");
      expect(suggestions[0]).toContain("denominator");
    });

    test('suggests fix for IndexError', () => {
      const error = "IndexError: list index out of range";
      const suggestions = getSuggestions('python', error);
      
      expect(suggestions).toHaveLength(1);
      expect(suggestions[0]).toContain("list item that doesn't exist");
      expect(suggestions[0]).toContain("list length");
    });
  });

  describe('JavaScript Suggestions', () => {
    test('suggests fix for ReferenceError', () => {
      const error = "ReferenceError: undefined_var is not defined";
      const suggestions = getSuggestions('javascript', error);
      
      expect(suggestions).toHaveLength(1);
      expect(suggestions[0]).toContain("undefined_var");
      expect(suggestions[0]).toContain("doesn't exist");
    });

    test('suggests fix for TypeError', () => {
      const error = "TypeError: Cannot read properties of undefined (reading 'name')";
      const suggestions = getSuggestions('javascript', error);
      
      expect(suggestions).toHaveLength(1);
      expect(suggestions[0]).toContain("name");
      expect(suggestions[0]).toContain("undefined");
    });

    test('suggests fix for function TypeError', () => {
      const error = "TypeError: someFunction is not a function";
      const suggestions = getSuggestions('javascript', error);
      
      expect(suggestions).toHaveLength(1);
      expect(suggestions[0]).toContain("someFunction");
      expect(suggestions[0]).toContain("isn't a function");
    });
  });

  describe('Java Suggestions', () => {
    test('suggests fix for cannot find symbol', () => {
      const error = "error: cannot find symbol\nsymbol: variable myVar";
      const suggestions = getSuggestions('java', error);
      
      expect(suggestions).toHaveLength(1);
      expect(suggestions[0]).toContain("myVar");
      expect(suggestions[0]).toContain("doesn't exist");
    });

    test('suggests fix for missing semicolon', () => {
      const error = "error: ';' expected";
      const suggestions = getSuggestions('java', error);
      
      expect(suggestions).toHaveLength(1);
      expect(suggestions[0]).toContain("Missing semicolon");
      expect(suggestions[0]).toContain("Java requires");
    });

    test('suggests fix for ArrayIndexOutOfBoundsException', () => {
      const error = "ArrayIndexOutOfBoundsException: Index 5 out of bounds for length 3";
      const suggestions = getSuggestions('java', error);
      
      expect(suggestions).toHaveLength(1);
      expect(suggestions[0]).toContain("index 5");
      expect(suggestions[0]).toContain("length 3");
      expect(suggestions[0]).toContain("Arrays start at 0");
    });
  });

  describe('General Behavior', () => {
    test('returns general suggestions for unknown errors', () => {
      const error = "Some unknown error message";
      const suggestions = getSuggestions('python', error);
      
      expect(suggestions.length).toBeGreaterThan(0);
      expect(suggestions.length).toBeLessThanOrEqual(2);
    });

    test('handles empty error messages', () => {
      const suggestions = getSuggestions('python', '');
      expect(suggestions).toEqual([]);
    });

    test('handles unsupported languages', () => {
      const error = "Some error";
      const suggestions = getSuggestions('unsupported', error);
      
      expect(suggestions.length).toBeLessThanOrEqual(2);
    });
  });
});