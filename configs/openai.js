import OpenAI from "openai"

const openai = OpenAI({
        apiKey: process.env.OPENAI_API_KEY,
        baseURL:  process.env.OPENAI_BASE_URL,
});