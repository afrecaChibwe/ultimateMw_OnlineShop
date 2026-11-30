import OpenAI from "openai";

// Defensive init — do NOT throw at module load.
// Auth guards run first; if they pass, the caller gets a clear error.
let openai = null;

const apiKey = process.env.OPENAI_API_KEY;

if (apiKey) {
    try {
        openai = new OpenAI({
            apiKey,
            baseURL: process.env.OPENAI_BASE_URL,
        });
    } catch (e) {
        console.error("[openai] Initialization failed:", e.message);
    }
} else {
    console.warn("[openai] Not configured. Missing: OPENAI_API_KEY");
}

export { openai };
export default openai;
