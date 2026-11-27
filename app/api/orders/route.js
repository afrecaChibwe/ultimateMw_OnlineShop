import prisma from "@/lib/prisma"
import { getAuth } from "@clerk/nextjs/server"
import Stripe from "stripe"
import { NextResponse } from "next/server"

export async function POST(request) {
    try {
        const { userId, has } = getAuth(request)

        if (!userId) {
            return NextResponse.json(
                { error: "Not authorized" },
                { status: 401 }
            )
        }

        const {
            addressId,
            items,
            couponCode,
            paymentMethod
        } = await request.json()

        if (
            !addressId ||
            !Array.isArray(items) ||
            items.length === 0 ||
            !["COD", "STRIPE"].includes(paymentMethod)
        ) {
            return NextResponse.json(
                { error: "Invalid order details" },
                { status: 400 }
            )
        }

        const address = await prisma.address.findFirst({
            where: { id: addressId, userId }
        })

        if (!address) {
            return NextResponse.json(
                { error: "Invalid delivery address" },
                { status: 400 }
            )
        }

        const isPlusMember =
            typeof has === "function" && has({ plan: "plus" })

        let coupon = null

        if (couponCode) {
            coupon = await prisma.coupon.findUnique({
                where: {
                    code: String(couponCode).trim().toUpperCase()
                }
            })

            if (!coupon || new Date(coupon.expiresAt) <= new Date()) {
                return NextResponse.json(
                    { error: "Coupon not found or expired" },
                    { status: 400 }
                )
            }

            if (coupon.forNewUser) {
                const previousOrder = await prisma.order.findFirst({
                    where: { userId },
                    select: { id: true }
                })

                if (previousOrder) {
                    return NextResponse.json(
                        { error: "Coupon valid for new users only" },
                        { status: 400 }
                    )
                }
            }

            if (coupon.forMember && !isPlusMember) {
                return NextResponse.json(
                    { error: "Coupon valid for members only" },
                    { status: 403 }
                )
            }

            if (
                !Number.isFinite(Number(coupon.discount)) ||
                Number(coupon.discount) < 0 ||
                Number(coupon.discount) > 100
            ) {
                return NextResponse.json(
                    { error: "Invalid coupon discount" },
                    { status: 400 }
                )
            }
        }

        // Validate products and quantities
        const productIds = [...new Set(items.map(item => item.id))]

        if (
            productIds.length !== items.length ||
            items.some(item =>
                typeof item.id !== "string" ||
                !Number.isInteger(Number(item.quantity)) ||
                Number(item.quantity) < 1
            )
        ) {
            return NextResponse.json(
                { error: "Invalid products or quantities" },
                { status: 400 }
            )
        }

        const products = await prisma.product.findMany({
            where: {
                id: { in: productIds },
                inStock: true,
                store: { is: { isActive: true, status: "approved" } }
            }
        })

        if (products.length !== productIds.length) {
            return NextResponse.json(
                { error: "Some products are unavailable" },
                { status: 400 }
            )
        }

        const productMap = new Map(
            products.map(product => [product.id, product])
        )

        const ordersByStore = new Map()

        for (const item of items) {
            const product = productMap.get(item.id)

            if (!product) {
                return NextResponse.json(
                    { error: "Product not found" },
                    { status: 400 }
                )
            }

            const storeId = product.storeId

            if (!ordersByStore.has(storeId)) {
                ordersByStore.set(storeId, [])
            }

            ordersByStore.get(storeId).push({
                id: product.id,
                price: Number(product.price),
                quantity: Number(item.quantity)
            })
        }

        const orderIds = []
        let fullAmount = 0
        let shippingFeeAdded = false

        for (const [storeId, sellerItems] of ordersByStore.entries()) {
            let total = sellerItems.reduce(
                (sum, item) => sum + item.price * item.quantity,
                0
            )

            if (coupon) {
                total -= total * Number(coupon.discount) / 100
            }

            if (!isPlusMember && !shippingFeeAdded) {
                total += 5
                shippingFeeAdded = true
            }

            total = Number(total.toFixed(2))
            fullAmount += total

            const order = await prisma.order.create({
                data: {
                    userId,
                    storeId,
                    addressId,
                    total,
                    paymentMethod,
                    isCouponUsed: Boolean(coupon),
                    coupon: coupon || {},
                    orderItems: {
                        create: sellerItems.map(item => ({
                            productId: item.id,
                            quantity: item.quantity,
                            price: item.price
                        }))
                    }
                }
            })

            orderIds.push(order.id)
        }

        if (paymentMethod === "STRIPE") {
            if (!process.env.STRIPE_SECRET_KEY) {
                throw new Error("Stripe secret key is not configured")
            }

            const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

            const origin =
                process.env.NEXT_PUBLIC_BASE_URL ||
                request.headers.get("origin")

            if (!origin) {
                throw new Error("Application URL is not configured")
            }

            const session = await stripe.checkout.sessions.create({
                payment_method_types: ["card"],
                line_items: [{
                    price_data: {
                        currency: "usd",
                        product_data: { name: "UltimateMw Order" },
                        unit_amount: Math.round(fullAmount * 100)
                    },
                    quantity: 1
                }],
                expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
                mode: "payment",
                success_url: `${origin}/loading?nextUrl=orders`,
                cancel_url: `${origin}/cart`,
                metadata: {
                    orderIds: orderIds.join(","),
                    userId,
                    appId: "ultimatemw"
                }
            })

            return NextResponse.json({ session })
        }

        await prisma.user.update({
            where: { id: userId },
            data: { cart: {} }
        })

        return NextResponse.json({
            message: "Orders placed successfully"
        })
    } catch (error) {
        console.error("Create order error:", error)
        return NextResponse.json(
            { error: error.message || "Unable to place order" },
            { status: 500 }
        )
    }
}

// Get orders for the signed-in customer
export async function GET(request) {
    try {
        const { userId } = getAuth(request)

        if (!userId) {
            return NextResponse.json(
                { error: "Not authorized" },
                { status: 401 }
            )
        }

        const orders = await prisma.order.findMany({
            where: {
                userId,
                OR: [
                    { paymentMethod: "COD" },
                    {
                        paymentMethod: "STRIPE",
                        isPaid: true
                    }
                ]
            },
            include: {
                orderItems: {
                    include: { product: true }
                },
                address: true
            },
            orderBy: { createdAt: "desc" }
        })

        return NextResponse.json({ orders })
    } catch (error) {
        console.error("Get customer orders error:", error)
        return NextResponse.json(
            { error: "Unable to fetch orders" },
            { status: 500 }
        )
    }
}
