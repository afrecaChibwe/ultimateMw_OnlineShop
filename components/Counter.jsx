'use client'

import { addToCart, removeFromCart } from "@/lib/features/cart/cartSlice"
import { useDispatch, useSelector } from "react-redux"

const Counter = ({ productId }) => {
    const quantity = useSelector(
        state => state.cart.cartItems[productId] || 0
    )
    const dispatch = useDispatch()

    return (
        <div className="inline-flex items-center gap-1 sm:gap-3 px-3 py-1 rounded border border-slate-200 max-sm:text-sm text-slate-600">
            <button
                type="button"
                onClick={() => dispatch(removeFromCart({ productId }))}
                disabled={quantity <= 0}
                className="p-1 select-none disabled:opacity-40"
                aria-label="Decrease quantity"
            >
                -
            </button>

            <p className="p-1">{quantity}</p>

            <button
                type="button"
                onClick={() => dispatch(addToCart({ productId }))}
                className="p-1 select-none"
                aria-label="Increase quantity"
            >
                +
            </button>
        </div>
    )
}

export default Counter
