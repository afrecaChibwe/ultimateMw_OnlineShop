import authSeller from "@/middlewares/authSeller"
import prisma from "@/lib/prisma"
import { getAuth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

// Get dashboard data for the authenticated seller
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

        const [orders, products] = await Promise.all([
            prisma.order.findMany({
                where: { storeId }
            }),
            prisma.product.findMany({
                where: { storeId },
                select: { id: true }
            })
        ])

        const ratings = products.length
            ? await prisma.rating.findMany({
                where: {
                    productId: {
                        in: products.map(product => product.id)
                    }
                },
                include: {
                    user: true,
                    product: true
                },
                orderBy: { createdAt: "desc" }
            })
            : []

        const dashboardData = {
            ratings,
            totalOrders: orders.length,
            totalEarnings: Math.round(
                orders.reduce(
                    (total, order) => total + Number(order.total || 0),
                    0
                )
            ),
            totalProducts: products.length
        }

        return NextResponse.json({ dashboardData })
    } catch (error) {
        console.error("Seller dashboard error:", error)
        return NextResponse.json(
            { error: "Unable to fetch seller dashboard" },
            { status: 500 }
        )
    }
}
