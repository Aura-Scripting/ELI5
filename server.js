import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

app.post('/api/summarize', async (req, res) => {
    const { topic } = req.body;

    if (!topic) {
        return res.status(400).json({ error: 'Topic or text is required.' });
    }

    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: `Summarize the following complex topic into simple, easy-to-understand bullet points. 
                                   Avoid advanced jargon. Explain it so someone completely outside the field can understand it immediately.
                                   
                                   Topic/Text to summarize:
                                   ${topic}`
                        }]
                    }]
                })
            }
        );

        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error?.message || 'Failed to generate summary');
        }

        const summaryText = data.candidates[0].content.parts[0].text;
        res.json({ summary: summaryText });

    } catch (error) {
        console.error('Error:', error);
        res.status(500).json({ error: 'An error occurred while generating the summary.' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});