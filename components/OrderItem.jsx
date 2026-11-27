'use client'

import Image from "next/image"
import { DotIcon } from "lucide-react"
import { useSelector } from "react-redux"
import Rating from "./Rating"
import { useState } from "react"
import RatingModal from "./RatingModal"

const OrderItem = ({ order }) => {
    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || "$"
    const [ratingModal, setRatingModal] = useState(null)

    const ratings = useSelector(state => state.rating.ratings || [])

    const address = order.address || {}
    const orderItems = order.orderItems || []

    const getRating = (productId) =>
        ratings.find(rating =>
            rating.orderId === order.id &&
            rating.productId === productId
        )

    const status = (order.status || "UNKNOWN")
        .replace(/_/g, " ")
        .toLowerCase()

    return (
        <>
            <tr className="text-sm">
                <td className="text-left">
                    <div className="flex flex-col gap-6">
                        {orderItems.map(item => {
                            const product = item.product || {}
                            const productRating = getRating(product.id)

                            return (
                                <div
                                    key={item.productId || product.id}
                                    className="flex items-center gap-4"
                                >
                                    <div className="w-20 aspect-square bg-slate-100 flex items-center justify-center rounded-md overflow-hidden">
                                        {product.images?.[0] ? (
                                            <Image
                                                className="h-14 w-auto object-contain"
                                                src={product.images[0]}
                                                alt={product.name || "Product"}
                                                width={80}
                                                height={80}
                                            />
                                        ) : (
                                            <span className="text-xs text-slate-400">
                                                No image
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex flex-col justify-center text-sm">
                                        <p className="font-medium text-slate-600 text-base">
                                            {product.name || "Product"}
                                        </p>

                                        <p>
                                            {currency}{item.price} Qty: {item.quantity}
                                        </p>

                                        <p className="mb-1">
                                            {new Date(order.createdAt).toDateString()}
                                        </p>

                                        {productRating ? (
                                            <Rating value={productRating.rating} />
                                        ) : order.status === "DELIVERED" ? (
                                            <button
                                                type="button"
                                                onClick={() => setRatingModal({
                                                    orderId: order.id,
                                                    productId: product.id,
                                                })}
                                                className="text-green-500 hover:bg-green-50 transition"
                                            >
                                                Rate Product
                                            </button>
                                        ) : null}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </td>

                <td className="text-center max-md:hidden">
                    {currency}{Number(order.total || 0).toLocaleString()}
                </td>

                <td className="text-left max-md:hidden">
                    <p>{address.name}, {address.street}</p>
                    <p>
                        {address.city}, {address.state}, {address.zip}, {address.country}
                    </p>
                    <p>{address.phone}</p>
                </td>

                <td className="text-left space-y-2 text-sm max-md:hidden">
                    <div className={`flex items-center justify-center gap-1 rounded-full p-1 ${
                        order.status === "PROCESSING"
                            ? "text-yellow-500 bg-yellow-100"
                            : order.status === "DELIVERED"
                                ? "text-green-500 bg-green-100"
                                : "text-slate-500 bg-slate-100"
                    }`}>
                        <DotIcon size={10} className="scale-250" />
                        {status}
                    </div>
                </td>
            </tr>

            <tr className="md:hidden">
                <td colSpan={5}>
                    <p>{address.name}, {address.street}</p>
                    <p>
                        {address.city}, {address.state}, {address.zip}, {address.country}
                    </p>
                    <p>{address.phone}</p>
                    <div className="flex items-center mt-3">
                        <span className="text-center mx-auto px-6 py-1.5 rounded bg-green-100 text-green-700">
                            {status}
                        </span>
                    </div>
                </td>
            </tr>

            <tr>
                <td colSpan={4}>
                    <div className="border-b border-slate-300 w-6/7 mx-auto" />
                </td>
            </tr>

            {ratingModal && (
                <RatingModal
                    ratingModal={ratingModal}
                    setRatingModal={setRatingModal}
                />
            )}
        </>
    )
}

export default OrderItem
