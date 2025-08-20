# Sample Python file for testing the Code Execution Timer extension
# You can write and test your code here

print("Hello from Code Execution Timer!")

def fibonacci(n):
    if n <= 1:
        return n
    return fibonacci(n - 1) + fibonacci(n - 2)

print(f"Fibonacci(10): {fibonacci(10)}")