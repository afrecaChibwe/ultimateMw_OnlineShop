'use client'

import PageTitle from "@/components/PageTitle"
import { useEffect, useState } from "react"
import OrderItem from "@/components/OrderItem"
import { useAuth, useUser } from "@clerk/nextjs"
import axios from "axios"
import { toast } from "react-hot-toast"
import { useRouter } from "next/navigation"
import Loading from "@/components/Loading"
import { useDispatch } from "react-redux"
import { fetchUserRatings } from "@/lib/features/rating/ratingSlice"

export default function Orders() {
    const { getToken } = useAuth()
    const { user, isLoaded } = useUser()
    const [orders, setOrders] = useState([])
    const [loading, setLoading] = useState(true)
    const router = useRouter()
    const dispatch = useDispatch()

    useEffect(() => {
        let cancelled = false

        const fetchOrders = async () => {
            try {
                const token = await getToken()

                const { data } = await axios.get("/api/orders", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                })

                if (!cancelled) {
                    setOrders(Array.isArray(data.orders) ? data.orders : [])
                }

                await dispatch(fetchUserRatings({ getToken }))
            } catch (error) {
                if (!cancelled) {
                    toast.error(
                        error?.response?.data?.error || error.message
                    )
                }
            } finally {
                if (!cancelled) setLoading(false)
            }
        }

        if (isLoaded) {
            if (user) {
                fetchOrders()
            } else {
                setLoading(false)
                router.push("/")
            }
        }

        return () => {
            cancelled = true
        }
    }, [isLoaded, user, getToken, router, dispatch])

    const pendingBankTransfers = Object.values(
        orders
            .filter(order =>
                order.paymentMethod === "BANK_TRANSFER" &&
                !order.isPaid &&
                order.paymentStatus !== "PAID" &&
                order.paymentReference
            )
            .reduce((groups, order) => {
                const reference = order.paymentReference;
                if (!groups[reference]) {
                    groups[reference] = {
                        reference,
                        total: 0,
                        orders: []
                    };
                }
                groups[reference].orders.push(order);
                groups[reference].total += Number(order.total || 0);
                return groups;
            }, {})
    );

    if (!isLoaded || loading) {
        return <Loading />
    }

    return (
        <div className="min-h-[70vh] mx-6">
            {orders.length > 0 ? (
                <div className="my-20 max-w-7xl mx-auto">
                    <PageTitle
                        heading="My Orders"
                        text={`Showing total ${orders.length} orders`}
                        linkText="Go to home"
                    />

                    {pendingBankTransfers.length > 0 && (
                        <div className="mb-8 space-y-4">
                            <h2 className="text-xl font-semibold text-slate-800">
                                Pending Bank Transfer Payments
                            </h2>

                            {pendingBankTransfers.map(transfer => (
                                <div key={transfer.reference} className="rounded-xl border border-orange-200 bg-orange-50 p-5">
                                    <p className="font-semibold text-slate-800">
                                        Complete your bank transfer
                                    </p>

                                    <p className="mt-2 text-sm text-slate-600">
                                        Payment reference:
                                    </p>
                                    <p className="break-all font-mono font-semibold text-slate-800">
                                        {transfer.reference}
                                    </p>

                                    <p className="mt-3 text-lg font-bold text-slate-800">
                                        Amount: {process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || "MK"}{transfer.total.toLocaleString()}
                                    </p>

                                    <div className="mt-4 rounded-lg bg-white p-4 text-sm text-slate-700">
                                        <p><strong>Bank:</strong> {process.env.NEXT_PUBLIC_BANK_NAME || 'National Bank of Malawi'}</p>
                                        <p><strong>Account Name:</strong> {process.env.NEXT_PUBLIC_BANK_ACCOUNT_NAME || 'Alfred Chibweza'}</p>
                                        <p><strong>Account Number:</strong> {process.env.NEXT_PUBLIC_BANK_ACCOUNT || '1008304935'}</p>
                                        <p><strong>Branch:</strong> {process.env.NEXT_PUBLIC_BANK_BRANCH || 'Lilongwe 3'}</p>
                                    </div>

                                    <p className="mt-3 text-sm text-slate-600">
                                        Use the payment reference above when transferring.
                                        Your order will remain pending until payment is received and confirmed.
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}

                    <table className="w-full max-w-5xl text-slate-500 table-auto border-separate border-spacing-y-12 border-spacing-x-4">
                        <thead>
                            <tr className="max-sm:text-sm text-slate-600 max-md:hidden">
                                <th className="text-left">Product</th>
                                <th className="text-center">Total Price</th>
                                <th className="text-left">Address</th>
                                <th className="text-left">Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {orders.map(order => (
                                <OrderItem order={order} key={order.id} />
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="min-h-[80vh] mx-6 flex items-center justify-center text-slate-400">
                    <h1 className="text-2xl sm:text-4xl font-semibold">
                        You have no orders
                    </h1>
                </div>
            )}
        </div>
    )
}
