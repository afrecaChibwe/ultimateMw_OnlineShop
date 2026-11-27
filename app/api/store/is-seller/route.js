import authSeller from "@/middlewares/authSeller"
import prisma from "@/lib/prisma"
import { getAuth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

// Check seller access and return store information
export async function GET(request) {
    try {
        const { userId } = getAuth(request)

        if (!userId) {
            return NextResponse.json(
                { error: "Not authorized" },
                { status: 401 }
            )
        }

        const isSeller = await authSeller(userId)

        if (!isSeller) {
            return NextResponse.json(
                { error: "Not authorized" },
                { status: 401 }
            )
        }

        const storeInfo = await prisma.store.findUnique({
            where: { userId }
        })

        if (!storeInfo) {
            return NextResponse.json(
                { error: "Store not found" },
                { status: 404 }
            )
        }

        return NextResponse.json({ isSeller, storeInfo })
    } catch (error) {
        console.error("Seller check error:", error)
        return NextResponse.json(
            { error: "Unable to verify seller access" },
            { status: 500 }
        )
    }
}
