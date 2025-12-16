module.exports = [
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[project]/src/app/api/story/generate/route.js [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$replicate$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/replicate/index.js [app-route] (ecmascript)");
;
;
async function POST(request) {
    try {
        const body = await request.json();
        const { prompt, language } = body;
        const replicate = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$replicate$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"]({
            auth: process.env.REPLICATE_API_TOKEN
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
        };
        // Using Llama 3 70B
        const llamaOutput = await replicate.run("meta/meta-llama-3-70b-instruct", {
            input: storyInput
        });
        // Llama 3 on Replicate usually returns an array of strings. We join them.
        const rawText = llamaOutput.join('');
        console.log("Raw LLM Output:", rawText);
        // Parse JSON (simple regex extraction to be safe)
        let storyData = {
            story: "",
            video_prompt: ""
        };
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
            storyData = {
                story: rawText,
                video_prompt: prompt
            };
        }
        // 2. Generate Video using Minimax / Hailuo
        console.log("Generating Video with prompt:", storyData.video_prompt);
        const videoOutput = await replicate.run("minimax/video-01", {
            input: {
                prompt: storyData.video_prompt,
                prompt_optimizer: true
            }
        });
        console.log("Video Output:", videoOutput);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            story: storyData.story,
            videoUrl: videoOutput,
            videoPrompt: storyData.video_prompt
        });
    } catch (error) {
        console.error('Story API Error:', error);
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: error.message
        }, {
            status: 500
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__63fa0f85._.js.map