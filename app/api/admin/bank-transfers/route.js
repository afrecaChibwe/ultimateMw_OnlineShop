import prisma from "@/lib/prisma"
import authAdmin from "@/middlewares/authAdmin"
import { getAuth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

export async function GET(request) {
    try {
        const { userId } = getAuth(request)

        if (!userId || !(await authAdmin(userId))) {
            return NextResponse.json({ error: "Not authorized" }, { status: 401 })
        }

        const orders = await prisma.order.findMany({
            where: {
                paymentMethod: "BANK_TRANSFER",
                paymentStatus: "PENDING",
                isPaid: false,
                paymentReference: { not: null }
            },
            include: {
                address: true,
                store: true,
                orderItems: { include: { product: true } }
            },
            orderBy: { createdAt: "desc" }
        })

        return NextResponse.json({ orders })
    } catch (error) {
        console.error("Fetch bank transfers error:", error)
        return NextResponse.json(
            { error: "Unable to fetch bank transfers" },
            { status: 500 }
        )
    }
}

export async function POST(request) {
    try {
        const { userId } = getAuth(request)

        if (!userId || !(await authAdmin(userId))) {
            return NextResponse.json({ error: "Not authorized" }, { status: 401 })
        }

        const { paymentReference } = await request.json()

        if (!paymentReference || typeof paymentReference !== "string") {
            return NextResponse.json(
                { error: "Valid payment reference is required" },
                { status: 400 }
            )
        }

        const result = await prisma.order.updateMany({
            where: {
                paymentReference,
                paymentMethod: "BANK_TRANSFER",
                paymentStatus: "PENDING",
                isPaid: false
            },
            data: {
                isPaid: true,
                paymentStatus: "PAID"
            }
        })

        if (result.count === 0) {
            return NextResponse.json(
                { error: "No pending bank-transfer orders found for this reference" },
                { status: 404 }
            )
        }

        return NextResponse.json({
            message: "Bank transfer confirmed",
            confirmedOrders: result.count
        })
    } catch (error) {
        console.error("Confirm bank transfer error:", error)
        return NextResponse.json(
            { error: "Unable to confirm bank transfer" },
            { status: 500 }
        )
    }
}
