import { NextResponse } from "next/server"
import { confirmPayChanguOrder } from "@/lib/payments/confirmPayChangu"

export async function GET(request) {
    const url = new URL(request.url)
    const txRef = url.searchParams.get("tx_ref")

    try {
        if (!txRef) {
            throw new Error("Missing payment reference")
        }

        await confirmPayChanguOrder(txRef)

        return NextResponse.redirect(
            new URL("/orders?payment=success", request.url)
        )
    } catch (error) {
        console.error("PayChangu callback error:", error.message)

        return NextResponse.redirect(
            new URL("/orders?payment=pending", request.url)
        )
    }
}
