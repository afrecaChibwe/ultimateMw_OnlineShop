import { NextResponse } from "next/server"
import {
    verifyPayChanguWebhook
} from "@/lib/payments/paychangu"
import {
    confirmPayChanguOrder
} from "@/lib/payments/confirmPayChangu"

export async function POST(request) {
    try {
        const rawBody = await request.text()
        const signature = request.headers.get("signature")

        if (!verifyPayChanguWebhook(rawBody, signature)) {
            return NextResponse.json(
                { error: "Invalid webhook signature" },
                { status: 401 }
            )
        }

        const payload = JSON.parse(rawBody)

        const txRef =
            payload.tx_ref ||
            payload.data?.tx_ref

        if (!txRef) {
            return NextResponse.json({ received: true })
        }

        if (payload.status === "success" || payload.data?.status === "success") {
            await confirmPayChanguOrder(txRef)
        }

        return NextResponse.json({ received: true })
    } catch (error) {
        console.error("PayChangu webhook error:", error.message)

        return NextResponse.json(
            { error: "Webhook processing failed" },
            { status: 500 }
        )
    }
}
