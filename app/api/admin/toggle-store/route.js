import prisma from "@/lib/prisma"
import authAdmin from "@/middlewares/authAdmin"
import { getAuth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

// Toggle a store's active status
export async function POST(request) {
    try {
        const { userId } = getAuth(request)

        if (!userId || !(await authAdmin(userId))) {
            return NextResponse.json(
                { error: "Not authorized" },
                { status: 401 }
            )
        }

        const { storeId } = await request.json()

        if (typeof storeId !== "string" || !storeId.trim()) {
            return NextResponse.json(
                { error: "Valid store ID is required" },
                { status: 400 }
            )
        }

        const store = await prisma.store.findUnique({
            where: { id: storeId }
        })

        if (!store) {
            return NextResponse.json(
                { error: "Store not found" },
                { status: 404 }
            )
        }

        await prisma.store.update({
            where: { id: storeId },
            data: { isActive: !store.isActive }
        })

        return NextResponse.json({
            message: "Store updated successfully",
            isActive: !store.isActive
        })
    } catch (error) {
        console.error("Toggle store error:", error)
        return NextResponse.json(
            { error: "Unable to update store" },
            { status: 500 }
        )
    }
}
