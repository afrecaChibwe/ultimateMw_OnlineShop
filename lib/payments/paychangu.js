import { createHmac, timingSafeEqual } from "crypto"

const API_URL = "https://api.paychangu.com"

function getSecretKey() {
    const key = process.env.PAYCHANGU_SECRET_KEY

    if (!key) {
        throw new Error("PayChangu secret key is not configured")
    }

    return key
}

export async function createPayChanguCheckout({
    amount,
    txRef,
    email,
    firstName,
    lastName,
    callbackUrl,
    returnUrl,
    meta
}) {
    if (!Number.isSafeInteger(amount) || amount < 1) {
        throw new Error("Invalid MWK payment amount")
    }

    const response = await fetch(`${API_URL}/payment`, {
        method: "POST",
        headers: {
            Authorization: `Bearer ${getSecretKey()}`,
            Accept: "application/json",
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            amount,
            currency: "MWK",
            tx_ref: txRef,
            email,
            first_name: firstName,
            last_name: lastName,
            callback_url: callbackUrl,
            return_url: returnUrl,
            customization: {
                title: "UltimateMw Order",
                description: "Marketplace purchase"
            },
            meta
        })
    })

    const data = await response.json()

    if (!response.ok || data.status !== "success") {
        throw new Error(data.message || "Unable to initialize PayChangu payment")
    }

    const checkoutUrl = data.data?.checkout_url

    if (!checkoutUrl) {
        throw new Error("PayChangu checkout URL was not returned")
    }

    return {
        checkoutUrl,
        txRef: data.data?.data?.tx_ref || txRef
    }
}

export async function verifyPayChanguPayment(txRef) {
    if (!txRef) {
        throw new Error("Payment reference is required")
    }

    const response = await fetch(
        `${API_URL}/verify-payment/${encodeURIComponent(txRef)}`,
        {
            headers: {
                Authorization: `Bearer ${getSecretKey()}`,
                Accept: "application/json"
            },
            cache: "no-store"
        }
    )

    const result = await response.json()

    if (!response.ok || result.status !== "success") {
        throw new Error(result.message || "Payment verification failed")
    }

    return result.data
}

export function verifyPayChanguWebhook(rawBody, signature) {
    const secret = process.env.PAYCHANGU_WEBHOOK_SECRET

    if (!secret || !signature) return false

    const expected = createHmac("sha256", secret)
        .update(rawBody)
        .digest("hex")

    const receivedBuffer = Buffer.from(signature, "utf8")
    const expectedBuffer = Buffer.from(expected, "utf8")

    return receivedBuffer.length === expectedBuffer.length &&
        timingSafeEqual(receivedBuffer, expectedBuffer)
}
