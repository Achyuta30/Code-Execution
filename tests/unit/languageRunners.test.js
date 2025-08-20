const pythonRunner = require('../../core-engine/runners/pythonRunner');
const jsRunner = require('../../core-engine/runners/jsRunner');
const javaRunner = require('../../core-engine/runners/javaRunner');
const cppRunner = require('../../core-engine/runners/cppRunner');

describe('Language Runners', () => {
  describe('JavaScript Runner', () => {
    test('runs basic JavaScript code', async () => {
      const code = 'console.log("hey there");';
      const result = await jsRunner.execute(code);
      
      expect(result.error).toBe('');
      expect(result.output).toContain('hey there');
      expect(typeof result.executionTime).toBe('number');
      expect(result.executionTime).toBeGreaterThan(0);
    });

    test('catches JavaScript runtime errors', async () => {
      const code = 'console.log(undefinedVariable);';
      const result = await jsRunner.execute(code);
      
      expect(result.error).toBeTruthy();
      expect(result.error).toContain('undefinedVariable is not defined');
      expect(typeof result.executionTime).toBe('number');
    });

    test('catches syntax errors', async () => {
      const code = 'console.log("missing quote);';
      const result = await jsRunner.execute(code);
      
      expect(result.error).toBeTruthy();
      expect(result.error).toContain('Unexpected token');
    });

    test('returns expression results', async () => {
      const code = '2 + 2';
      const result = await jsRunner.execute(code);
      
      expect(result.error).toBe('');
      expect(result.output).toContain('4');
    });
  });

  describe('Python Runner', () => {
    test('runs basic Python code', async () => {
      const code = 'print("hi python")';
      const result = await pythonRunner.execute(code);
      
      if (result.error && result.error.includes('Python not found')) {
        console.log('Python not installed, skipping Python tests');
        return;
      }
      
      expect(result.error).toBe('');
      expect(result.output).toContain('hi python');
      expect(typeof result.executionTime).toBe('number');
    });

    test('catches Python syntax errors', async () => {
      const code = 'print("missing quote)';
      const result = await pythonRunner.execute(code);
      
      if (result.error && result.error.includes('Python not found')) {
        console.log('Python not installed, skipping Python error test');
        return;
      }
      
      expect(result.error).toBeTruthy();
    });

    test('catches Python name errors', async () => {
      const code = 'print(undefined_variable)';
      const result = await pythonRunner.execute(code);
      
      if (result.error && result.error.includes('Python not found')) {
        console.log('Python not installed, skipping Python name error test');
        return;
      }
      
      expect(result.error).toBeTruthy();
      expect(result.error).toContain('NameError');
    });
  });

  describe('Java Runner', () => {
    test('runs basic Java code', async () => {
      const code = `
public class Main {
    public static void main(String[] args) {
        System.out.println("hi java");
    }
}`;
      const result = await javaRunner.execute(code);
      
      if (result.error && result.error.includes('not found')) {
        console.log('Java not installed, skipping Java tests');
        return;
      }
      
      expect(result.error).toBe('');
      expect(result.output).toContain('hi java');
      expect(typeof result.executionTime).toBe('number');
    });

    test('catches Java compilation errors', async () => {
      const code = `
public class Main {
    public static void main(String[] args) {
        System.out.println("missing semicolon")
    }
}`;
      const result = await javaRunner.execute(code);
      
      if (result.error && result.error.includes('not found')) {
        console.log('Java not installed, skipping Java error test');
        return;
      }
      
      expect(result.error).toBeTruthy();
    });
  });

  describe('C++ Runner', () => {
    test('runs basic C++ code', async () => {
      const code = `
#include <iostream>
using namespace std;

int main() {
    cout << "hi cpp" << endl;
    return 0;
}`;
      const result = await cppRunner.execute(code);
      
      if (result.error && result.error.includes('not found')) {
        console.log('C++ compiler not installed, skipping C++ tests');
        return;
      }
      
      expect(result.error).toBe('');
      expect(result.output).toContain('hi cpp');
      expect(typeof result.executionTime).toBe('number');
    });

    test('catches C++ compilation errors', async () => {
      const code = `
#include <iostream>
using namespace std;

int main() {
    cout << "missing semicolon" << endl
    return 0;
}`;
      const result = await cppRunner.execute(code);
      
      if (result.error && result.error.includes('not found')) {
        console.log('C++ compiler not installed, skipping C++ error test');
        return;
      }
      
      expect(result.error).toBeTruthy();
    });
  });
});