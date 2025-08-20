const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const { executeCode } = require('../core-engine/runner');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, '../frontend')));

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

app.listen(PORT, () => {
  console.log(`Code execution timer backend running on http://localhost:${PORT}`);
});