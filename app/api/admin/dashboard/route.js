import prisma from "@/lib/prisma"
import authAdmin from "@/middlewares/authAdmin"
import { getAuth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

// Get dashboard data for the administrator
export async function GET(request) {
    try {
        const { userId } = getAuth(request)

        if (!userId || !(await authAdmin(userId))) {
            return NextResponse.json(
                { error: "Not authorized" },
                { status: 401 }
            )
        }

        const [orders, stores, products, allOrders] = await Promise.all([
            prisma.order.count(),
            prisma.store.count(),
            prisma.product.count(),
            prisma.order.findMany({
                select: {
                    createdAt: true,
                    total: true
                },
                orderBy: { createdAt: "desc" }
            })
        ])

        const totalRevenue = allOrders.reduce(
            (total, order) => total + Number(order.total || 0),
            0
        )

        const dashboardData = {
            orders,
            stores,
            products,
            revenue: totalRevenue.toFixed(2),
            allOrders
        }

        return NextResponse.json({ dashboardData })
    } catch (error) {
        console.error("Admin dashboard error:", error)
        return NextResponse.json(
            { error: "Unable to fetch dashboard data" },
            { status: 500 }
        )
    }
}
