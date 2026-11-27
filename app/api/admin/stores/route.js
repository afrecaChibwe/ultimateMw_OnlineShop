import prisma from "@/lib/prisma"
import authAdmin from "@/middlewares/authAdmin"
import { getAuth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

// Get all approved stores
export async function GET(request) {
    try {
        const { userId } = getAuth(request)

        if (!userId || !(await authAdmin(userId))) {
            return NextResponse.json(
                { error: "Not authorized" },
                { status: 401 }
            )
        }

        const stores = await prisma.store.findMany({
            where: { status: "approved" },
            include: { user: true },
            orderBy: { createdAt: "desc" }
        })

        return NextResponse.json({ stores })
    } catch (error) {
        console.error("Admin stores error:", error)
        return NextResponse.json(
            { error: "Unable to fetch stores" },
            { status: 500 }
        )
    }
}
