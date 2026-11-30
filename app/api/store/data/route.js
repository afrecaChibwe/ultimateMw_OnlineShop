import prisma from "@/lib/prisma"
import { NextResponse } from "next/server"

// Get active store information and its products
export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url)
        const username = searchParams.get("username")?.trim().toLowerCase()

        if (!username) {
            return NextResponse.json(
                { error: "Missing username" },
                { status: 400 }
            )
        }

        const store = await prisma.store.findFirst({
            where: {
                username,
                isActive: true
            },
            include: {
                products: {
                    include: { rating: true }
                }
            }
        })

        if (!store) {
            return NextResponse.json(
                { error: "Store not found" },
                { status: 404 }
            )
        }

        return NextResponse.json({ store })
    } catch (error) {
        console.error("Store data error:", error)
        return NextResponse.json(
            { error: "Unable to fetch store data" },
            { status: 500 }
        )
    }
}
