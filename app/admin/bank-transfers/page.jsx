'use client'

import { useCallback, useEffect, useState } from "react"
import { useAuth } from "@clerk/nextjs"
import axios from "axios"
import toast from "react-hot-toast"
import Loading from "@/components/Loading"

export default function BankTransfersPage() {
    const { getToken } = useAuth()
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const [confirming, setConfirming] = useState("")
    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || "MK"

    const fetchTransfers = useCallback(async () => {
        try {
            const token = await getToken()
            const { data } = await axios.get("/api/admin/bank-transfers", {
                headers: { Authorization: `Bearer ${token}` }
            })
            setOrders(data.orders || [])
        } catch (error) {
            toast.error(error.response?.data?.error || "Unable to load bank transfers")
        } finally {
            setLoading(false)
        }
    }, [getToken])

    useEffect(() => {
        fetchTransfers()
    }, [fetchTransfers])

    const confirmPayment = async (paymentReference) => {
        if (!window.confirm("Have you checked your National Bank account and confirmed that this payment was received?")) {
            return
        }

        try {
            setConfirming(paymentReference)
            const token = await getToken()

            const { data } = await axios.post(
                "/api/admin/bank-transfers",
                { paymentReference },
                { headers: { Authorization: `Bearer ${token}` } }
            )

            toast.success(data.message || "Payment confirmed")
            await fetchTransfers()
        } catch (error) {
            toast.error(error.response?.data?.error || "Unable to confirm payment")
        } finally {
            setConfirming("")
        }
    }

    if (loading) return <Loading />

    const groupedTransfers = Object.values(
        orders.reduce((groups, order) => {
            const reference = order.paymentReference
            if (!groups[reference]) groups[reference] = []
            groups[reference].push(order)
            return groups
        }, {})
    )

    return (
        <div className="text-slate-600">
            <h1 className="text-2xl font-medium text-slate-800">
                Bank Transfers
            </h1>
            <p className="mt-2 text-sm">
                Review payments received in your National Bank account before confirming.
            </p>

            <div className="mt-6 mb-5">
                <p className="text-sm">
                    Pending payment references: <strong>{groupedTransfers.length}</strong>
                </p>
            </div>

            {groupedTransfers.length === 0 ? (
                <div className="rounded-lg border border-slate-200 p-8 text-center">
                    No pending bank transfers.
                </div>
            ) : (
                <div className="flex flex-col gap-5">
                    {groupedTransfers.map((group) => {
                        const reference = group[0].paymentReference
                        const total = group.reduce(
                            (sum, order) => sum + Number(order.total || 0),
                            0
                        )

                        return (
                            <div key={reference} className="rounded-lg border border-slate-200 bg-white p-4 sm:p-6">
                                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                    <div>
                                        <p className="text-xs text-slate-400">Payment reference</p>
                                        <p className="font-mono text-sm break-all text-slate-800">
                                            {reference}
                                        </p>
                                        <p className="mt-2 text-sm">
                                            Customer: {group[0].address?.name || "Customer"}
                                        </p>
                                        <p className="text-sm">
                                            Email: {group[0].address?.email || "Not available"}
                                        </p>
                                        <p className="text-sm">
                                            Date: {new Date(group[0].createdAt).toLocaleString()}
                                        </p>
                                    </div>

                                    <div className="sm:text-right">
                                        <p className="text-xs text-slate-400">Total to receive</p>
                                        <p className="text-xl font-semibold text-slate-800">
                                            {currency}{total.toLocaleString()}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            {group.length} seller order(s)
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4 border-t border-slate-100 pt-3">
                                    <p className="mb-2 text-sm font-medium">Order breakdown</p>
                                    {group.map((order) => (
                                        <div key={order.id} className="flex justify-between gap-3 py-1 text-sm">
                                            <span className="break-all">
                                                Order {order.id}
                                            </span>
                                            <span className="whitespace-nowrap">
                                                {currency}{Number(order.total).toLocaleString()}
                                            </span>
                                        </div>
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    disabled={confirming === reference}
                                    onClick={() => confirmPayment(reference)}
                                    className="mt-5 rounded-lg bg-green-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                                >
                                    {confirming === reference ? "Confirming..." : "Confirm Payment Received"}
                                </button>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
