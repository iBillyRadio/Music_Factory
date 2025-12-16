import { NextResponse } from 'next/server';
import Replicate from 'replicate';

export async function POST(request) {
    try {
        const body = await request.json();
        const { prompt, language } = body;

        const replicate = new Replicate({
            auth: process.env.REPLICATE_API_TOKEN,
        });

        // 1. Generate Story & Visual Description using Llama 3
        console.log("Generating Story...");
        const storyInput = {
            prompt: `You are a creative storyteller. 
      User Prompt: "${prompt}"
      Target Language: ${language || "English"}
      
      Task:
      1. Write a short, engaging flash fiction story (max 100 words) in ${language || "English"}.
      2. Write a highly detailed, cinematic prompt (IN ENGLISH) for an AI Video Generator that captures the essence/climax of this story.
      
      Output Format (JSON only):
      {
        "story": "The story text...",
        "video_prompt": "Cinematic shot of..."
      }`,
            max_tokens: 500
            // Removing 'system_prompt' or formatting constraints to keep it simple for now, 
            // relying on the prompt to enforce JSON.
        };

        // Using Llama 3 70B
        const llamaOutput = await replicate.run(
            "meta/meta-llama-3-70b-instruct",
            { input: storyInput }
        );

        // Llama 3 on Replicate usually returns an array of strings. We join them.
        const rawText = llamaOutput.join('');
        console.log("Raw LLM Output:", rawText);

        // Parse JSON (simple regex extraction to be safe)
        let storyData = { story: "", video_prompt: "" };
        try {
            const jsonMatch = rawText.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                storyData = JSON.parse(jsonMatch[0]);
            } else {
                // Fallback if not valid JSON
                storyData = {
                    story: rawText,
                    video_prompt: "Cinematic " + prompt
                };
            }
        } catch (e) {
            console.error("JSON Parse Error:", e);
            storyData = { story: rawText, video_prompt: prompt };
        }

        // 2. Generate Video using Minimax / Hailuo
        console.log("Generating Video with prompt:", storyData.video_prompt);

        const videoOutput = await replicate.run(
            "minimax/video-01",
            {
                input: {
                    prompt: storyData.video_prompt,
                    prompt_optimizer: true
                }
            }
        );

        console.log("Video Output:", videoOutput);

        return NextResponse.json({
            story: storyData.story,
            videoUrl: videoOutput, // Minimax returns a URL string
            videoPrompt: storyData.video_prompt
        });

    } catch (error) {
        console.error('Story API Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
