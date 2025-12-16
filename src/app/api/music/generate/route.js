import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        const body = await request.json();
        const { prompt, genre, title, language, voice, speed } = body;
        const cookie = process.env.SUNO_COOKIE;
        const perplexityKey = process.env.PERPLEXITY_API_KEY;

        if (!cookie) {
            return NextResponse.json({ error: 'Suno Cookie not configured' }, { status: 500 });
        }
        if (!perplexityKey) {
            return NextResponse.json({ error: 'Perplexity API Key not configured' }, { status: 500 });
        }

        // 1. Generate Lyrics & Style Tags using Perplexity (Llama 3)
        console.log("Step 1: generating lyrics with Perplexity (Llama 3)...");

        const userGoal = `${genre ? genre + " style." : ""} ${voice ? voice + " vocals." : ""} ${speed ? speed + " tempo." : ""} ${prompt}`;

        const systemPrompt = `You are a professional song writer.
      User Goal: "${userGoal}"
      Target Language: ${language || "English"}
      
      Task:
      1. Write full song lyrics in ${language || "English"} with structure tags like [Verse 1], [Chorus], [Bridge], [Outro].
      2. Suggest a precise "Style Description" for an AI music generator (comma separated genres/instruments).
      3. Create a short, catchy Title.
      
      Output Format (JSON only):
      {
        "lyrics": "[Verse 1]...",
        "style": "synthwave, female vocals, 100bpm",
        "title": "Song Title"
      }
      
      Keep lyrics concise (2 verses, 1 chorus). Do not output markdown code blocks.`;

        let generatedData = { lyrics: "", style: genre || "pop", title: title || "New Song" };

        try {
            // Perplexity Llama 3 API Call
            const perplexityRes = await fetch('https://api.perplexity.ai/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${perplexityKey}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: "sonar",
                    messages: [
                        { role: "system", content: systemPrompt },
                        { role: "user", content: "Write the song now." }
                    ],
                    max_tokens: 1000,
                    temperature: 0.7
                })
            });

            if (!perplexityRes.ok) {
                const errText = await perplexityRes.text();
                throw new Error(`Perplexity API Error: ${perplexityRes.status} ${errText}`);
            }

            const pData = await perplexityRes.json();
            const rawText = pData.choices[0]?.message?.content || "";
            console.log("Perplexity Output:", rawText);

            // Clean up markdown code blocks if present
            const cleanText = rawText.replace(/```json/g, '').replace(/```/g, '');

            const jsonMatch = cleanText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                generatedData = JSON.parse(jsonMatch[0]);
            } else {
                console.warn("No JSON match, using raw text as lyrics");
                generatedData.lyrics = rawText;
            }

        } catch (e) {
            console.error("Perplexity (Lyrics) Failed:", e);
            generatedData.lyrics = `(Generation Failed: ${e.message || "Unknown Error"}. Please try again.)`;
        }

        // 2. Return Data for Manual Entry (User Request: Manual Mode Only)
        console.log("Step 2: Returning data to user for manual Suno entry (Auto-Gen Disabled)");

        return NextResponse.json({
            lyrics: generatedData.lyrics,
            style: generatedData.style,
            title: generatedData.title,
            manualMode: true, // Forces frontend to show Copy UI
            message: "Lyrics generated significantly. Copy these into Suno."
        });

    } catch (error) {
        console.error('API Handler Error:', error);
        return NextResponse.json({ error: `Internal Server Error: ${error.message}` }, { status: 500 });
    }
}
