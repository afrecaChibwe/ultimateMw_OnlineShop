'use client'

import Counter from "@/components/Counter"
import OrderSummary from "@/components/OrderSummary"
import PageTitle from "@/components/PageTitle"
import { deleteItemFromCart } from "@/lib/features/cart/cartSlice"
import { Trash2Icon } from "lucide-react"
import Image from "next/image"
import { useMemo } from "react"
import { useDispatch, useSelector } from "react-redux"

export default function Cart() {
    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || 'MK'

    const cartItems = useSelector(state => state.cart.cartItems || {})
    const products = useSelector(state => state.product.list || [])
    const dispatch = useDispatch()

    const cartEntries = Object.entries(cartItems)

    const cartArray = useMemo(() => {
        return Object.entries(cartItems).map(([productId, quantity]) => {
            const product = products.find(item => item.id === productId)
            const parsedQuantity = Number(quantity)

            if (
                !product ||
                !Number.isInteger(parsedQuantity) ||
                parsedQuantity < 1
            ) {
                return null
            }

            return {
                ...product,
                quantity: parsedQuantity,
            }
        }).filter(Boolean)
    }, [cartItems, products])

    const totalPrice = cartArray.reduce(
        (total, item) =>
            total + Number(item.price || 0) * item.quantity,
        0
    )

    const handleDeleteItemFromCart = (productId) => {
        dispatch(deleteItemFromCart({ productId }))
    }

    if (cartEntries.length === 0) {
        return (
            <div className="min-h-[80vh] mx-6 flex items-center justify-center text-slate-400">
                <h1 className="text-2xl sm:text-4xl font-semibold">
                    Your cart is empty
                </h1>
            </div>
        )
    }

    if (products.length === 0) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center text-slate-500">
                Loading your cart products...
            </div>
        )
    }

    return (
        <div className="min-h-screen mx-4 sm:mx-6 text-slate-800">
            <div className="max-w-7xl mx-auto">
                <PageTitle
                    heading="My Cart"
                    text="items in your cart"
                    linkText="Add more"
                />

                {cartArray.length === 0 ? (
                    <p className="py-10 text-center text-slate-500">
                        Your cart products are unavailable. Please refresh or add products again.
                    </p>
                ) : (
                    <div className="flex items-start justify-between gap-5 max-lg:flex-col">
                        <div className="w-full overflow-x-auto">
                            <table className="w-full max-w-4xl text-slate-600 table-auto">
                                <thead>
                                    <tr className="max-sm:text-sm">
                                        <th className="text-left">Product</th>
                                        <th>Quantity</th>
                                        <th>Total Price</th>
                                        <th className="max-md:hidden">Remove</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {cartArray.map(item => (
                                        <tr key={item.id} className="border-b border-slate-100">
                                            <td className="py-4">
                                                <div className="flex gap-3 items-center">
                                                    <div className="flex shrink-0 items-center justify-center bg-slate-100 size-18 rounded-md overflow-hidden">
                                                        {item.images?.[0] ? (
                                                            <Image
                                                                src={item.images[0]}
                                                                className="h-14 w-auto object-contain"
                                                                alt={item.name || 'Product'}
                                                                width={100}
                                                                height={100}
                                                            />
                                                        ) : (
                                                            <span className="text-xs text-slate-400">
                                                                No image
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div>
                                                        <p className="max-sm:text-sm font-medium">
                                                            {item.name}
                                                        </p>
                                                        <p className="text-xs text-slate-500">
                                                            {item.category}
                                                        </p>
                                                        <p>
                                                            {currency}{Number(item.price || 0).toLocaleString()}
                                                        </p>

                                                        <button
                                                            type="button"
                                                            onClick={() => handleDeleteItemFromCart(item.id)}
                                                            aria-label={`Remove ${item.name} from cart`}
                                                            className="md:hidden flex items-center gap-1 mt-2 text-xs text-red-500"
                                                        >
                                                            <Trash2Icon size={14} />
                                                            Remove
                                                        </button>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="text-center">
                                                <Counter productId={item.id} />
                                            </td>

                                            <td className="text-center whitespace-nowrap">
                                                {currency}{(
                                                    Number(item.price || 0) * item.quantity
                                                ).toLocaleString()}
                                            </td>

                                            <td className="text-center max-md:hidden">
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteItemFromCart(item.id)}
                                                    aria-label={`Remove ${item.name} from cart`}
                                                    className="text-red-500 hover:bg-red-50 p-2.5 rounded-full active:scale-95 transition-all"
                                                >
                                                    <Trash2Icon size={18} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {cartArray.length < cartEntries.length && (
                                <p className="text-sm text-amber-600 mt-3">
                                    Some cart products are unavailable. Remove or refresh those items before checkout.
                                </p>
                            )}
                        </div>

                        <OrderSummary
                            totalPrice={totalPrice}
                            items={cartArray}
                        />
                    </div>
                )}
            </div>
        </div>
    )
}
