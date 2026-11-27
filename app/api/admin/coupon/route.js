import { inngest } from "@/inngest/client"
import prisma from "@/lib/prisma"
import authAdmin from "@/middlewares/authAdmin"
import { getAuth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

// Add a new coupon
export async function POST(request) {
    try {
        const { userId } = getAuth(request)

        if (!userId || !(await authAdmin(userId))) {
            return NextResponse.json(
                { error: "Not authorized" },
                { status: 401 }
            )
        }

        const { coupon } = await request.json()

        if (
            !coupon ||
            typeof coupon.code !== "string" ||
            !coupon.code.trim() ||
            !coupon.expiresAt
        ) {
            return NextResponse.json(
                { error: "Valid coupon code and expiry date are required" },
                { status: 400 }
            )
        }

        const code = coupon.code.trim().toUpperCase()
        const expiresAt = new Date(coupon.expiresAt)

        if (Number.isNaN(expiresAt.getTime()) || expiresAt <= new Date()) {
            return NextResponse.json(
                { error: "Expiry date must be in the future" },
                { status: 400 }
            )
        }

        const newCoupon = await prisma.coupon.create({
            data: {
                ...coupon,
                code,
                expiresAt
            }
        })

        await inngest.send({
            name: "app/coupon.expired",
            data: {
                code: newCoupon.code,
                expires_at: newCoupon.expiresAt
            }
        })

        return NextResponse.json({
            message: "Coupon added successfully"
        })
    } catch (error) {
        console.error("Create coupon error:", error)
        return NextResponse.json(
            { error: "Unable to create coupon" },
            { status: 500 }
        )
    }
}

// Delete a coupon by code
export async function DELETE(request) {
    try {
        const { userId } = getAuth(request)

        if (!userId || !(await authAdmin(userId))) {
            return NextResponse.json(
                { error: "Not authorized" },
                { status: 401 }
            )
        }

        const { searchParams } = new URL(request.url)
        const code = searchParams.get("code")?.trim().toUpperCase()

        if (!code) {
            return NextResponse.json(
                { error: "Missing coupon code" },
                { status: 400 }
            )
        }

        await prisma.coupon.delete({
            where: { code }
        })

        return NextResponse.json({
            message: "Coupon deleted successfully"
        })
    } catch (error) {
        console.error("Delete coupon error:", error)
        return NextResponse.json(
            { error: "Unable to delete coupon" },
            { status: 500 }
        )
    }
}

// Get all coupons
export async function GET(request) {
    try {
        const { userId } = getAuth(request)

        if (!userId || !(await authAdmin(userId))) {
            return NextResponse.json(
                { error: "Not authorized" },
                { status: 401 }
            )
        }

        const coupons = await prisma.coupon.findMany({
            orderBy: { expiresAt: "desc" }
        })

        return NextResponse.json({ coupons })
    } catch (error) {
        console.error("Get coupons error:", error)
        return NextResponse.json(
            { error: "Unable to fetch coupons" },
            { status: 500 }
        )
    }
}
