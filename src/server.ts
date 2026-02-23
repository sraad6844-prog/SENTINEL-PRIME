import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const browserDistFolder = join(__dirname, '../browser');

const app = express();
app.use(express.json());

const angularApp = new AngularNodeAppEngine();

// Initialize Gemini AI
const genAI = new GoogleGenAI({ apiKey: process.env['GEMINI_API_KEY'] || '' });

// Mock Security Tools Data
const MOCK_VULNERABILITIES = [
  {
    id: 'VULN-001',
    type: 'SQL Injection',
    severity: 'Critical',
    target: '192.168.1.15',
    status: 'Detected',
    timestamp: new Date().toISOString(),
    description: 'Potential SQL injection vulnerability detected in the login form parameter "username".',
    remediation: 'Use prepared statements or parameterized queries to sanitize user input.'
  },
  {
    id: 'VULN-002',
    type: 'Cross-Site Scripting (XSS)',
    severity: 'High',
    target: 'api.internal.corp',
    status: 'Detected',
    timestamp: new Date().toISOString(),
    description: 'Reflected XSS vulnerability found in the search results page.',
    remediation: 'Implement proper output encoding for all user-supplied data.'
  },
  {
    id: 'VULN-003',
    type: 'Outdated SSH Version',
    severity: 'Medium',
    target: '10.0.0.42',
    status: 'Mitigated',
    timestamp: new Date().toISOString(),
    description: 'The target is running an outdated version of OpenSSH (7.2) which is susceptible to several vulnerabilities.',
    remediation: 'Upgrade to OpenSSH version 8.0 or higher.'
  }
];

const MOCK_RECON_DATA = {
  '192.168.1.1': {
    ports: [22, 80, 443, 8080],
    os: 'Linux 5.x',
    services: ['OpenSSH 8.2', 'Apache 2.4.41', 'nginx 1.18.0'],
    last_seen: new Date().toISOString()
  },
  '192.168.1.15': {
    ports: [80, 3306],
    os: 'Ubuntu 20.04',
    services: ['Apache 2.4.41', 'MySQL 8.0.21'],
    last_seen: new Date().toISOString()
  }
};

// AI Agent Endpoint
app.post('/api/ai/analyze', async (req, res) => {
  const { prompt, agentType, context } = req.body;
  
  try {
    const response = await genAI.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Context: ${JSON.stringify(context || {})}\n\nPrompt: ${prompt}`,
      config: {
        systemInstruction: `You are the ${agentType} of SENTINEL PRIME, an advanced AI-driven cybersecurity ecosystem. 
        Your goal is to provide expert analysis, exploit strategies, or remediation advice based on the user's input and the provided system context.
        Keep your tone professional, technical, and slightly futuristic.
        If you are the Strategist Agent, focus on attack vectors and kill chains.
        If you are the Analyst Agent, focus on vulnerability assessment and risk scoring.
        If you are the Code Agent, provide secure code snippets or exploit PoCs.
        If you are the Narrator Agent, provide high-level summaries.
        Always format your response in a clear, structured Markdown format.`
      }
    });

    res.json({ text: response.text });
  } catch (error) {
    console.error('AI Analysis Error:', error);
    res.status(500).json({ error: 'Failed to perform AI analysis' });
  }
});

// Security Tools Endpoints
app.get('/api/security/vulnerabilities', (req, res) => {
  res.json(MOCK_VULNERABILITIES);
});

app.get('/api/security/recon/:target', (req, res) => {
  const target = req.params['target'];
  const data = MOCK_RECON_DATA[target as keyof typeof MOCK_RECON_DATA] || { error: 'Target not found in database' };
  res.json(data);
});

app.post('/api/security/scan', (req, res) => {
  const { target, type } = req.body;
  // Simulate a scan with more realistic output
  setTimeout(() => {
    const results = [
      { tool: 'Nmap', output: `Scanning ${target}...\nPORT     STATE SERVICE\n22/tcp   open  ssh\n80/tcp   open  http\n443/tcp  open  https`, timestamp: new Date().toISOString() },
      { tool: 'Masscan', output: `Discovered 3 open ports on ${target}`, timestamp: new Date().toISOString() }
    ];
    if (type === 'web') {
      results.push({ tool: 'Nuclei', output: '[info] http-missing-security-headers: https://' + target, timestamp: new Date().toISOString() });
    }
    res.json({
      status: 'success',
      message: `Scan of type ${type} completed for ${target}`,
      results
    });
  }, 3000);
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point, or it is ran via PM2.
 */
if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 3000;
  app.listen(port, () => {
    console.log(`SENTINEL PRIME Core Engine running on port ${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
