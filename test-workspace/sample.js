// Sample JavaScript file for testing the Code Execution Timer extension
// You can write and test your code here

console.log("Hello from Code Execution Timer!");

function fibonacci(n) {
    if (n <= 1) return n;
    return fibonacci(n - 1) + fibonacci(n - 2);
}

console.log("Fibonacci(10):", fibonacci(10));