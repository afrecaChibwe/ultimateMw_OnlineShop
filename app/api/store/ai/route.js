import authSeller from "@/middlewares/authSeller";
import { getAuth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { openai } from "@/configs/openai";

async function main(base64Image, mimeType) {
    const messages = [
        {
            role: "system",
            content: `You are a product listing assistant for an e-commerce store.
Analyze the product image and return only valid JSON:
{
  "name": "Short product name",
  "description": "Marketing-friendly product description"
}`,
        },
        {
            role: "user",
            content: [
                {
                    type: "text",
                    text: "Analyze this product image and return its name and description.",
                },
                {
                    type: "image_url",
                    image_url: {
                        url: `data:${mimeType};base64,${base64Image}`,
                    },
                },
            ],
        },
    ];

    const response = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages,
    });

    const raw = response.choices?.[0]?.message?.content;

    if (!raw) {
        throw new Error("AI returned an empty response");
    }

    const cleaned = raw.replace(/```json|```/g, "").trim();

    let parsed;

    try {
        parsed = JSON.parse(cleaned);
    } catch {
        throw new Error("AI did not return valid JSON");
    }

    if (
        typeof parsed.name !== "string" ||
        typeof parsed.description !== "string"
    ) {
        throw new Error("AI returned an invalid product description");
    }

    return {
        name: parsed.name.trim(),
        description: parsed.description.trim(),
    };
}

export async function POST(request) {
    try {
        const { userId } = getAuth(request);

        if (!userId) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const storeId = await authSeller(userId);

        if (!storeId) {
            return NextResponse.json(
                { error: "Not authorized" },
                { status: 403 }
            );
        }

        const { base64Image, mimeType } = await request.json();

        if (
            typeof base64Image !== "string" ||
            !base64Image ||
            !["image/jpeg", "image/png", "image/webp"].includes(mimeType)
        ) {
            return NextResponse.json(
                { error: "Invalid image data or format" },
                { status: 400 }
            );
        }

        if (base64Image.length > 7_000_000) {
            return NextResponse.json(
                { error: "Image is too large" },
                { status: 413 }
            );
        }

        const result = await main(base64Image, mimeType);

        return NextResponse.json(result);
    } catch (error) {
        console.error("Store AI error:", error);

        return NextResponse.json(
            { error: "Unable to generate product information" },
            { status: 500 }
        );
    }
}
