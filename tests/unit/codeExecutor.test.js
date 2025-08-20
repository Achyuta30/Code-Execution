const { executeCode } = require('../../core-engine/runner');

describe('Code Runner', () => {
  test('executes JavaScript through main runner', async () => {
    const result = await executeCode('javascript', 'console.log("hi runner");');
    
    expect(result.output).toContain('hi runner');
    expect(result.error).toBe('');
    expect(typeof result.executionTime).toBe('number');
    expect(result.executionTime).toBeGreaterThan(0);
  });

  test('rejects unsupported languages', async () => {
    const result = await executeCode('unsupported', 'some code');
    
    expect(result.error).toContain('Unsupported language');
    expect(result.suggestions).toHaveLength(1);
    expect(result.suggestions[0]).toContain('Supported languages are');
  });

  test('normalizes language names', async () => {
    const result = await executeCode('JAVASCRIPT', 'console.log("Hi");');
    
    expect(result.output).toContain('Hi');
    expect(result.error).toBe('');
  });

  test('provides error suggestions', async () => {
    const result = await executeCode('javascript', 'undefined_function();');
    
    expect(result.error).toBeTruthy();
    expect(result.suggestions).toHaveLength(1);
    expect(result.suggestions[0]).toContain('undefined_function');
  });

  test('runs Python when available', async () => {
    const result = await executeCode('python', 'print("hi python")');
    
    if (result.error && result.error.includes('Python not found')) {
      console.log('Python not installed, test passed with expected error');
      expect(result.error).toContain('Python not found');
      return;
    }
    
    expect(result.output).toContain('hi python');
    expect(result.error).toBe('');
  });

  test('compiles and runs Java when available', async () => {
    const javaCode = `
public class Main {
    public static void main(String[] args) {
        System.out.println("hi java");
    }
}`;
    
    const result = await executeCode('java', javaCode);
    
    if (result.error && result.error.includes('not found')) {
      console.log('Java not installed, test passed with expected error');
      expect(result.error).toContain('not found');
      return;
    }
    
    expect(result.output).toContain('hi java');
    expect(result.error).toBe('');
    expect(typeof result.compilationTime).toBe('number');
  });

  test('handles runtime exceptions', async () => {
    // This tests the try-catch in executeCode
    const result = await executeCode('javascript', 'throw new Error("runtime error");');
    
    expect(result.error).toBeTruthy();
    expect(result.error).toContain('runtime error');
    expect(Array.isArray(result.suggestions)).toBe(true);
  });

  test('returns consistent result format', async () => {
    const result = await executeCode('javascript', 'console.log("hi");');
    
    expect(result).toHaveProperty('output');
    expect(result).toHaveProperty('error');
    expect(result).toHaveProperty('suggestions');
    expect(result).toHaveProperty('executionTime');
    
    expect(typeof result.output).toBe('string');
    expect(typeof result.error).toBe('string');
    expect(Array.isArray(result.suggestions)).toBe(true);
    expect(typeof result.executionTime).toBe('number');
  });
});