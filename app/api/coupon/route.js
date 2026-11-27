import prisma from "@/lib/prisma"
import { getAuth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

// Verify a coupon
export async function POST(request) {
    try {
        const { userId, has } = getAuth(request)

        if (!userId) {
            return NextResponse.json(
                { error: "Please sign in to use a coupon" },
                { status: 401 }
            )
        }

        const { code } = await request.json()

        if (typeof code !== "string" || !code.trim()) {
            return NextResponse.json(
                { error: "Please enter a coupon code" },
                { status: 400 }
            )
        }

        const coupon = await prisma.coupon.findFirst({
            where: {
                code: code.trim().toUpperCase(),
                expiresAt: { gt: new Date() }
            }
        })

        if (!coupon) {
            return NextResponse.json(
                { error: "Coupon not found or expired" },
                { status: 404 }
            )
        }

        if (coupon.forNewUser) {
            const userOrders = await prisma.order.findMany({
                where: { userId },
                select: { id: true },
                take: 1
            })

            if (userOrders.length > 0) {
                return NextResponse.json(
                    { error: "This coupon is valid for new users only" },
                    { status: 400 }
                )
            }
        }

        if (coupon.forMember) {
            const hasPlusPlan =
                typeof has === "function" && has({ plan: "plus" })

            if (!hasPlusPlan) {
                return NextResponse.json(
                    { error: "This coupon is valid for members only" },
                    { status: 403 }
                )
            }
        }

        return NextResponse.json({ coupon })
    } catch (error) {
        console.error("Verify coupon error:", error)
        return NextResponse.json(
            { error: "Unable to verify coupon" },
            { status: 500 }
        )
    }
}
