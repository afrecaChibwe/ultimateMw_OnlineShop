import imagekit from "@/configs/imagekit"
import prisma from "@/lib/prisma"
import { getAuth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

// Create a seller store application
export async function POST(request) {
    try {
        const { userId } = getAuth(request)

        if (!userId) {
            return NextResponse.json(
                { error: "Please sign in first" },
                { status: 401 }
            )
        }

        const formData = await request.formData()

        const name = formData.get("name")?.toString().trim()
        const username = formData.get("username")?.toString().trim().toLowerCase()
        const description = formData.get("description")?.toString().trim()
        const email = formData.get("email")?.toString().trim()
        const contact = formData.get("contact")?.toString().trim()
        const address = formData.get("address")?.toString().trim()
        const image = formData.get("image")

        if (
            !name || !username || !description ||
            !email || !contact || !address ||
            !image || typeof image.arrayBuffer !== "function"
        ) {
            return NextResponse.json(
                { error: "Missing or invalid store information" },
                { status: 400 }
            )
        }

        const existingStore = await prisma.store.findFirst({
            where: { userId }
        })

        if (existingStore) {
            return NextResponse.json({
                status: existingStore.status
            })
        }

        const usernameTaken = await prisma.store.findUnique({
            where: { username }
        })

        if (usernameTaken) {
            return NextResponse.json(
                { error: "Username already taken" },
                { status: 409 }
            )
        }

        const buffer = Buffer.from(await image.arrayBuffer())

        const response = await imagekit.upload({
            file: buffer,
            fileName: image.name || "store-logo",
            folder: "logos"
        })

        const optimizedImage = imagekit.url({
            path: response.filePath,
            transformation: [
                { quality: "auto" },
                { format: "webp" },
                { width: "512" }
            ]
        })

        await prisma.store.create({
            data: {
                userId,
                name,
                description,
                username,
                email,
                contact,
                address,
                logo: optimizedImage
            }
        })

        return NextResponse.json({
            message: "Application submitted. Waiting for approval."
        })
    } catch (error) {
        console.error("Create store error:", error)
        return NextResponse.json(
            { error: "Unable to create store application" },
            { status: 500 }
        )
    }
}

// Check current seller application status
export async function GET(request) {
    try {
        const { userId } = getAuth(request)

        if (!userId) {
            return NextResponse.json(
                { error: "Please sign in first" },
                { status: 401 }
            )
        }

        const store = await prisma.store.findFirst({
            where: { userId },
            select: { status: true }
        })

        return NextResponse.json({
            status: store?.status || "not registered"
        })
    } catch (error) {
        console.error("Get store status error:", error)
        return NextResponse.json(
            { error: "Unable to check store status" },
            { status: 500 }
        )
    }
}
