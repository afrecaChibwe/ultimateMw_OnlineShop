import prisma from "@/lib/prisma"
import authAdmin from "@/middlewares/authAdmin"
import { getAuth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

// Approve or reject a seller application
export async function POST(request) {
    try {
        const { userId } = getAuth(request)

        if (!userId || !(await authAdmin(userId))) {
            return NextResponse.json(
                { error: "Not authorized" },
                { status: 401 }
            )
        }

        const { storeId, status } = await request.json()

        if (
            typeof storeId !== "string" ||
            !storeId.trim() ||
            !["approved", "rejected"].includes(status)
        ) {
            return NextResponse.json(
                { error: "Valid store ID and status are required" },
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
            data: {
                status,
                isActive: status === "approved"
            }
        })

        return NextResponse.json({
            message: `Store ${status} successfully`
        })
    } catch (error) {
        console.error("Approve store error:", error)
        return NextResponse.json(
            { error: "Unable to update store application" },
            { status: 500 }
        )
    }
}

// Get pending and rejected seller applications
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
            where: {
                status: { in: ["pending", "rejected"] }
            },
            include: { user: true },
            orderBy: { createdAt: "desc" }
        })

        return NextResponse.json({ stores })
    } catch (error) {
        console.error("Get store applications error:", error)
        return NextResponse.json(
            { error: "Unable to fetch store applications" },
            { status: 500 }
        )
    }
}
