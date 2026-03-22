require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const multer = require('multer');
const pdfParse = require('pdf-parse');

const app = express();
const port = process.env.PORT || 3000;

// Initialize Google Gen AI Client
const ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Setup Multer for memory storage
const upload = multer({ storage: multer.memoryStorage() });

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.')); // Serve root (index.html, script.js, styles.css)
app.use('/assets', express.static('assets')); // Serve Assets folder

// Add request logging
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
    next();
});

// Routes
app.post('/summarize', async (req, res) => {
    const { text, style, length } = req.body;

    if (!text) {
        return res.status(400).json({ error: 'Text content is required' });
    }

    try {
        const prompt = `Summarize the following text.\n\nFormat: ${style || 'Paragraph'}\n\nLength: ${length || 'Medium'}\n\nText:\n${text}`;

        const model = ai.getGenerativeModel({ model: "gemini-2.5-flash" });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const textResponse = response.text();

        res.json({ result: textResponse });
    } catch (error) {
        console.error('Summarization Error:', error);
        const status = error.status || 500;
        const message = error.message || 'Failed to generate summary.';
        res.status(status).json({ error: `${message} (Detail: ${error.message})` });
    }
});

app.post('/summarize-pdf', upload.single('pdf'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No PDF file uploaded.' });
        }

        const { style, length } = req.body;

        // Parse PDF buffer
        const pdfData = await pdfParse(req.file.buffer);
        const text = pdfData.text.trim();

        if (!text || text.length < 10) {
            return res.status(400).json({ error: 'Could not extract enough text from the PDF.' });
        }

        const prompt = `Summarize the following text.\n\nFormat: ${style || 'Paragraph'}\n\nLength: ${length || 'Medium'}\n\nText:\n${text}`;

        const model = ai.getGenerativeModel({ model: "gemini-2.5-flash" });
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const textResponse = response.text();

        res.json({ result: textResponse });
    } catch (error) {
        console.error('PDF Summarization Error:', error);
        const status = error.status || 500;
        const message = error.message || 'Failed to process or summarize the PDF.';
        res.status(status).json({ error: `${message} (Detail: ${error.message})` });
    }
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
});
