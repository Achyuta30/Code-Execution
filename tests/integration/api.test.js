const request = require('supertest');
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');

// Create test app (similar to main server but without starting)
const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));

// Import the executeCode function
const { executeCode } = require('../../core-engine/runner');

app.post('/run-code', async (req, res) => {
  try {
    const { language, code } = req.body;
    
    if (!language || !code) {
      return res.status(400).json({
        success: false,
        error: 'Language and code are required',
        executionTime: 0
      });
    }

    const result = await executeCode(language, code);

    res.json({
      success: !result.error,
      output: result.output || '',
      error: result.error || '',
      suggestions: result.suggestions || [],
      executionTime: result.executionTime || 0,
      compilationTime: result.compilationTime || 0
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
      output: '',
      suggestions: [],
      executionTime: 0
    });
  }
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

describe('API Integration Tests', () => {
  describe('POST /run-code', () => {
    test('executes JavaScript code successfully', async () => {
      const response = await request(app)
        .post('/run-code')
        .send({
          language: 'javascript',
          code: 'console.log("hey API");'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.output).toContain('hey API');
      expect(typeof response.body.executionTime).toBe('number');
      expect(response.body.executionTime).toBeGreaterThan(0);
      expect(response.body.error).toBe('');
    });

    test('provides error suggestions for JS failures', async () => {
      const response = await request(app)
        .post('/run-code')
        .send({
          language: 'javascript',
          code: 'console.log(nonExistentVar);'
        })
        .expect(200);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBeTruthy();
      expect(response.body.suggestions).toHaveLength(1);
      expect(response.body.suggestions[0]).toContain('nonExistentVar');
      expect(typeof response.body.executionTime).toBe('number');
    });

    test('runs Python when installed', async () => {
      const response = await request(app)
        .post('/run-code')
        .send({
          language: 'python',
          code: 'print("hi from python")'
        })
        .expect(200);

      if (response.body.error && response.body.error.includes('Python not found')) {
        console.log('Python not installed, skipping Python API test');
        return;
      }

      expect(response.body.success).toBe(true);
      expect(response.body.output).toContain('hi from python');
      expect(typeof response.body.executionTime).toBe('number');
    });

    test('rejects requests without language', async () => {
      const response = await request(app)
        .post('/run-code')
        .send({
          code: 'console.log("yo");'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Language and code are required');
    });

    test('rejects requests without code', async () => {
      const response = await request(app)
        .post('/run-code')
        .send({
          language: 'javascript'
        })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Language and code are required');
    });

    test('rejects unsupported languages', async () => {
      const response = await request(app)
        .post('/run-code')
        .send({
          language: 'unsupported',
          code: 'print "stuff"'
        })
        .expect(200);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Unsupported language');
      expect(response.body.suggestions).toHaveLength(1);
    });

    test('measures execution time accurately', async () => {
      const response = await request(app)
        .post('/run-code')
        .send({
          language: 'javascript',
          code: 'for(let i = 0; i < 1000; i++) { Math.sqrt(i); }'
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.executionTime).toBeGreaterThan(0);
      expect(response.body.executionTime).toBeLessThan(1000); // Should be under 1 second
    });

    test('processes large code inputs', async () => {
      const largeCode = 'console.log("hi");'.repeat(100);
      const response = await request(app)
        .post('/run-code')
        .send({
          language: 'javascript',
          code: largeCode
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(typeof response.body.executionTime).toBe('number');
    });
  });

  describe('GET /health', () => {
    test('returns health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body.status).toBe('ok');
      expect(response.body.timestamp).toBeTruthy();
      expect(new Date(response.body.timestamp)).toBeInstanceOf(Date);
    });
  });

  describe('Error Handling', () => {
    test('rejects malformed JSON', async () => {
      const response = await request(app)
        .post('/run-code')
        .set('Content-Type', 'application/json')
        .send('bad json')
        .expect(400);
    });

    test('rejects empty requests', async () => {
      const response = await request(app)
        .post('/run-code')
        .send({})
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toContain('Language and code are required');
    });
  });
});