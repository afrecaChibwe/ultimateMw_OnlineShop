import prisma from "@/lib/prisma"
import Stripe from "stripe"
import { NextResponse } from "next/server"

// Stripe webhook
export async function POST(request) {
    try {
        if (
            !process.env.STRIPE_SECRET_KEY ||
            !process.env.STRIPE_WEBHOOK_SECRET
        ) {
            return NextResponse.json(
                { error: "Stripe webhook is not configured" },
                { status: 500 }
            )
        }

        const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
        const body = await request.text()
        const signature = request.headers.get("stripe-signature")

        if (!signature) {
            return NextResponse.json(
                { error: "Missing Stripe signature" },
                { status: 400 }
            )
        }

        const event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET
        )

        if (event.type === "checkout.session.completed") {
            const session = event.data.object
            const { orderIds, userId, appId } = session.metadata || {}

            if (appId !== "ultimatemw" || !orderIds || !userId) {
                return NextResponse.json(
                    { error: "Invalid checkout metadata" },
                    { status: 400 }
                )
            }

            if (session.payment_status === "paid") {
                const ids = orderIds.split(",").filter(Boolean)

                await prisma.$transaction([
                    prisma.order.updateMany({
                        where: {
                            id: { in: ids },
                            userId,
                            paymentMethod: "STRIPE"
                        },
                        data: { isPaid: true }
                    }),
                    prisma.user.update({
                        where: { id: userId },
                        data: { cart: {} }
                    })
                ])
            }
        }

        return NextResponse.json({ received: true })
    } catch (error) {
        console.error("Stripe webhook error:", error)
        return NextResponse.json(
            { error: "Webhook verification or processing failed" },
            { status: 400 }
        )
    }
}
