import prisma from "@/lib/prisma"
import { verifyPayChanguPayment } from "@/lib/payments/paychangu"

export async function confirmPayChanguOrder(txRef) {
    if (!txRef || typeof txRef !== "string") {
        throw new Error("Invalid payment reference")
    }

    const orders = await prisma.order.findMany({
        where: {
            paymentReference: txRef,
            paymentMethod: "PAYCHANGU"
        }
    })

    if (!orders.length) {
        throw new Error("No matching orders found")
    }

    const expectedAmount = orders.reduce(
        (sum, order) => sum + Number(order.total),
        0
    )

    const userId = orders[0].userId

    if (orders.some(order => order.userId !== userId)) {
        throw new Error("Payment order ownership mismatch")
    }

    const verification = await verifyPayChanguPayment(txRef)
    const payment = verification?.data ?? verification

    if (
        payment.tx_ref !== txRef ||
        payment.status !== "success" ||
        payment.currency !== "MWK" ||
        Number(payment.amount) !== expectedAmount
    ) {
        throw new Error("Payment verification details do not match the order")
    }

    await prisma.$transaction(async (tx) => {
        await tx.order.updateMany({
            where: {
                paymentReference: txRef,
                paymentMethod: "PAYCHANGU"
            },
            data: {
                isPaid: true,
                paymentStatus: "PAID"
            }
        })

        await tx.user.update({
            where: { id: userId },
            data: { cart: {} }
        })
    })

    return true
}
