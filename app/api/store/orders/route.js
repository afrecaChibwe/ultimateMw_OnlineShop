import prisma from "@/lib/prisma"
import authSeller from "@/middlewares/authSeller"
import { getAuth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

// Update an order belonging to the authenticated seller
export async function POST(request) {
    try {
        const { userId } = getAuth(request)

        if (!userId) {
            return NextResponse.json(
                { error: "Not authorized" },
                { status: 401 }
            )
        }

        const storeId = await authSeller(userId)

        if (!storeId) {
            return NextResponse.json(
                { error: "Not authorized" },
                { status: 401 }
            )
        }

        const { orderId, status } = await request.json()

        if (
            typeof orderId !== "string" ||
            !orderId.trim() ||
            typeof status !== "string" ||
            !status.trim()
        ) {
            return NextResponse.json(
                { error: "Valid order ID and status are required" },
                { status: 400 }
            )
        }

        const result = await prisma.order.updateMany({
            where: {
                id: orderId,
                storeId
            },
            data: { status }
        })

        if (result.count === 0) {
            return NextResponse.json(
                { error: "Order not found for this store" },
                { status: 404 }
            )
        }

        return NextResponse.json({
            message: "Order status updated"
        })
    } catch (error) {
        console.error("Seller order update error:", error)
        return NextResponse.json(
            { error: "Unable to update order status" },
            { status: 500 }
        )
    }
}

// Get all orders belonging to the authenticated seller
export async function GET(request) {
    try {
        const { userId } = getAuth(request)

        if (!userId) {
            return NextResponse.json(
                { error: "Not authorized" },
                { status: 401 }
            )
        }

        const storeId = await authSeller(userId)

        if (!storeId) {
            return NextResponse.json(
                { error: "Not authorized" },
                { status: 401 }
            )
        }

        const orders = await prisma.order.findMany({
            where: { storeId },
            include: {
                user: true,
                address: true,
                orderItems: {
                    include: { product: true }
                }
            },
            orderBy: { createdAt: "desc" }
        })

        return NextResponse.json({ orders })
    } catch (error) {
        console.error("Seller orders error:", error)
        return NextResponse.json(
            { error: "Unable to fetch orders" },
            { status: 500 }
        )
    }
}
