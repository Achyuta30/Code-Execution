const { executeCode } = require('../../core-engine/runner');

describe('Performance Tests', () => {
  test('JavaScript executes quickly', async () => {
    const startTime = Date.now();
    const result = await executeCode('javascript', 'console.log("hello");');
    const totalTime = Date.now() - startTime;
    
    expect(result.error).toBe('');
    expect(result.executionTime).toBeLessThan(100); 
    expect(totalTime).toBeLessThan(500); // Complete round-trip 500ms
  });

  test('handles loops efficiently', async () => {
    const code = `
let sum = 0;
for (let i = 0; i < 10000; i++) {
    sum += i;
}
console.log(sum);`;
    
    const result = await executeCode('javascript', code);
    
    expect(result.error).toBe('');
    expect(result.output).toContain('49995000');
    expect(result.executionTime).toBeLessThan(500); // Even with loops, keep fast
  });

  test('multiple small executions stay consistent', async () => {
    const executions = [];
    
    for (let i = 0; i < 5; i++) {
      const result = await executeCode('javascript', `console.log(${i});`);
      executions.push(result.executionTime);
    }
    
    // Check that each run is quick
    executions.forEach(time => {
      expect(time).toBeLessThan(50);
      expect(time).toBeGreaterThan(0);
    });
    
    // Make sure times are consistent (no crazy outliers)
    const avg = executions.reduce((a, b) => a + b) / executions.length;
    const maxDeviation = Math.max(...executions.map(t => Math.abs(t - avg)));
    expect(maxDeviation).toBeLessThan(avg * 2); // No run takes more than 2x the average
  });

  test('error handling adds minimal overhead', async () => {
    const successResult = await executeCode('javascript', 'console.log("ok");');
    const errorResult = await executeCode('javascript', 'undefined_var;');
    
    expect(successResult.error).toBe('');
    expect(errorResult.error).toBeTruthy();
    
    // Error handling doesn't add much overhead
    expect(errorResult.executionTime).toBeLessThan(successResult.executionTime + 100);
  });

  test('large output does not affect timing', async () => {
    const code = `
for (let i = 0; i < 100; i++) {
    console.log("Line " + i + " - more text here to fill up space");
}`;
    
    const result = await executeCode('javascript', code);
    
    expect(result.error).toBe('');
    expect(result.output.length).toBeGreaterThan(1000); // More generated
    expect(result.executionTime).toBeLessThan(200); // runs fast
  });
});