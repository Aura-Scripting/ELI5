export default async (request, context) => {
    // Only allow POST requests
    if (request.method !== "POST") {
        return new Response(JSON.stringify({ error: "Method not allowed" }), { 
            status: 405,
            headers: { "Content-Type": "application/json" }
        });
    }

    try {
        const { topic } = await request.json();
        const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

        if (!topic) {
            return new Response(JSON.stringify({ error: "Topic or text is required." }), { 
                status: 400, 
                headers: { "Content-Type": "application/json" }
            });
        }

        // Call Gemini API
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
            return new Response(JSON.stringify({ error: data.error?.message || 'Failed to generate summary' }), { 
                status: response.status,
                headers: { "Content-Type": "application/json" }
            });
        }

        const summaryText = data.candidates[0].content.parts[0].text;
        
        return new Response(JSON.stringify({ summary: summaryText }), {
            status: 200,
            headers: { "Content-Type": "application/json" }
        });

    } catch (error) {
        return new Response(JSON.stringify({ error: "An error occurred while generating the summary." }), { 
            status: 500,
            headers: { "Content-Type": "application/json" }
        });
    }
};