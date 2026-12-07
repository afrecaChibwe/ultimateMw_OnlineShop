'use client'

import { addToCart } from "@/lib/features/cart/cartSlice"
import { StarIcon, TagIcon, EarthIcon, CreditCardIcon, UserIcon } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import Image from "next/image"
import Counter from "./Counter"
import { useDispatch, useSelector } from "react-redux"

const ProductDetails = ({ product }) => {
    const productId = product.id
    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || 'MK'
    const cart = useSelector(state => state.cart.cartItems)
    const dispatch = useDispatch()
    const router = useRouter()

    const images = Array.isArray(product.images) ? product.images : []
    const ratings = Array.isArray(product.rating) ? product.rating : []
    const [mainImage, setMainImage] = useState(images[0] || '')

    const averageRating = ratings.length
        ? ratings.reduce((total, item) => total + Number(item.rating || 0), 0) / ratings.length
        : 0

    const discount = Number(product.mrp) > 0
        ? Math.max(0, ((Number(product.mrp) - Number(product.price)) / Number(product.mrp)) * 100)
        : 0

    const addToCartHandler = () => {
        dispatch(addToCart({ productId }))
    }

    return (
        <div className="flex max-lg:flex-col gap-12">
            <div className="flex max-sm:flex-col-reverse gap-3">
                <div className="flex sm:flex-col gap-3">
                    {images.map((image, index) => (
                        <button
                            type="button"
                            key={index}
                            onClick={() => setMainImage(image)}
                            aria-label={`View product image ${index + 1}`}
                            className="bg-slate-100 flex items-center justify-center size-26 rounded-lg group cursor-pointer"
                        >
                            <Image
                                src={image}
                                className="group-hover:scale-103 group-active:scale-95 transition"
                                alt={`${product.name} image ${index + 1}`}
                                width={45}
                                height={45}
                            />
                        </button>
                    ))}
                </div>

                <div className="flex justify-center items-center h-100 sm:size-113 bg-slate-100 rounded-lg">
                    {mainImage ? (
                        <Image src={mainImage} alt={product.name || 'Product'} width={500} height={500} />
                    ) : (
                        <span className="text-slate-400">No image available</span>
                    )}
                </div>
            </div>

            <div className="flex-1">
                <h1 className="text-3xl font-semibold text-slate-800">{product.name}</h1>

                <div className="flex items-center mt-2">
                    {Array.from({ length: 5 }).map((_, index) => (
                        <StarIcon
                            key={index}
                            size={14}
                            className="text-transparent mt-0.5"
                            fill={averageRating >= index + 1 ? '#00C950' : '#D1D5DB'}
                        />
                    ))}
                    <p className="text-sm ml-3 text-slate-500">{ratings.length} Reviews</p>
                </div>

                <div className="flex items-start my-6 gap-3 text-2xl font-semibold text-slate-800">
                    <p>{currency}{product.price}</p>
                    <p className="text-xl text-slate-500 line-through">{currency}{product.mrp}</p>
                </div>

                {discount > 0 && (
                    <div className="flex items-center gap-2 text-slate-500">
                        <TagIcon size={14} />
                        <p>Save {discount.toFixed(0)}% right now</p>
                    </div>
                )}

                <div className="flex items-end gap-5 mt-10">
                    {cart[productId] && (
                        <div className="flex flex-col gap-3">
                            <p className="text-lg text-slate-800 font-semibold">Quantity</p>
                            <Counter productId={productId} />
                        </div>
                    )}

                    <button
                        onClick={() => !cart[productId] ? addToCartHandler() : router.push('/cart')}
                        className="bg-slate-800 text-white px-10 py-3 text-sm font-medium rounded hover:bg-slate-900 active:scale-95 transition"
                    >
                        {!cart[productId] ? 'Add to Cart' : 'View Cart'}
                    </button>
                </div>

                <hr className="border-gray-300 my-5" />

                <div className="flex flex-col gap-4 text-slate-500">
                    <p className="flex gap-3"><EarthIcon className="text-slate-400" /> Free shipping worldwide</p>
                    <p className="flex gap-3"><CreditCardIcon className="text-slate-400" /> 100% Secured Payment</p>
                    <p className="flex gap-3"><UserIcon className="text-slate-400" /> Trusted by top brands</p>
                </div>
            </div>
        </div>
    )
}

export default ProductDetails
