'use client'

import { ArrowRight, StarIcon } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { useState } from "react"

const ProductDescription = ({ product }) => {
    const [selectedTab, setSelectedTab] = useState('Description')
    const ratings = Array.isArray(product.rating) ? product.rating : []
    const store = product.store

    return (
        <div className="my-18 text-sm text-slate-600">
            <div className="flex border-b border-slate-200 mb-6 max-w-2xl">
                {['Description', 'Reviews'].map((tab) => (
                    <button
                        type="button"
                        className={`${tab === selectedTab ? 'border-b-[1.5px] font-semibold' : 'text-slate-400'} px-3 py-2 font-medium`}
                        key={tab}
                        onClick={() => setSelectedTab(tab)}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {selectedTab === 'Description' && (
                <p className="max-w-xl">{product.description || 'No description available.'}</p>
            )}

            {selectedTab === 'Reviews' && (
                <div className="flex flex-col gap-3 mt-14">
                    {ratings.length === 0 ? (
                        <p>No reviews yet for this product.</p>
                    ) : (
                        ratings.map((item, index) => (
                            <div key={item.id || index} className="flex gap-5 mb-10">
                                {item.user?.image ? (
                                    <Image
                                        src={item.user.image}
                                        alt={item.user.name || 'Customer'}
                                        className="size-10 rounded-full"
                                        width={100}
                                        height={100}
                                    />
                                ) : (
                                    <div className="size-10 rounded-full bg-slate-200 flex items-center justify-center">
                                        <span>{(item.user?.name || 'C').charAt(0)}</span>
                                    </div>
                                )}

                                <div>
                                    <div className="flex items-center">
                                        {Array.from({ length: 5 }).map((_, starIndex) => (
                                            <StarIcon
                                                key={starIndex}
                                                size={18}
                                                className="text-transparent mt-0.5"
                                                fill={item.rating >= starIndex + 1 ? '#00C950' : '#D1D5DB'}
                                            />
                                        ))}
                                    </div>
                                    <p className="text-sm max-w-lg my-4">{item.review}</p>
                                    <p className="font-medium text-slate-800">{item.user?.name || 'Customer'}</p>
                                    {item.createdAt && (
                                        <p className="mt-3 font-light">
                                            {new Date(item.createdAt).toDateString()}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {store && (
                <div className="flex gap-3 mt-14">
                    {store.logo && (
                        <Image
                            src={store.logo}
                            alt={store.name || 'Store'}
                            className="size-11 rounded-full ring ring-slate-400"
                            width={100}
                            height={100}
                        />
                    )}
                    <div>
                        <p className="font-medium text-slate-600">
                            Product by {store.name || 'Store'}
                        </p>
                        {store.username && (
                            <Link
                                href={`/shop/${store.username}`}
                                className="flex items-center gap-1.5 text-green-500"
                            >
                                View store <ArrowRight size={14} />
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}

export default ProductDescription
