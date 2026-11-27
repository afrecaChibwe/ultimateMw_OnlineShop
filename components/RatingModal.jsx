'use client'

import { Star, XIcon } from "lucide-react"
import { useState } from "react"
import toast from "react-hot-toast"
import { useAuth } from "@clerk/nextjs"
import { useDispatch } from "react-redux"
import axios from "axios"
import { addRating } from "@/lib/features/rating/ratingSlice"

const RatingModal = ({ ratingModal, setRatingModal }) => {
    const { getToken } = useAuth()
    const dispatch = useDispatch()

    const [rating, setRating] = useState(0)
    const [review, setReview] = useState("")
    const [submitting, setSubmitting] = useState(false)

    const handleSubmit = async () => {
        if (rating < 1 || rating > 5) {
            toast.error("Please select a rating")
            return
        }

        if (review.trim().length > 2000) {
            toast.error("Review must not exceed 2000 characters")
            return
        }

        if (submitting) return

        setSubmitting(true)

        try {
            const token = await getToken()

            const { data } = await axios.post(
                "/api/rating",
                {
                    productId: ratingModal.productId,
                    orderId: ratingModal.orderId,
                    rating,
                    review: review.trim(),
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            )

            dispatch(addRating(data.rating))
            toast.success(data.message || "Rating submitted")
            setRatingModal(null)
        } catch (error) {
            toast.error(
                error?.response?.data?.error || error.message
            )
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/30 p-4">
            <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-sm relative">
                <button
                    type="button"
                    onClick={() => setRatingModal(null)}
                    aria-label="Close rating form"
                    className="absolute top-3 right-3 text-gray-500"
                >
                    <XIcon size={20} />
                </button>

                <h2 className="text-xl font-medium text-slate-600 mb-4">
                    Rate Product
                </h2>

                <div className="flex items-center justify-center mb-4">
                    {Array.from({ length: 5 }, (_, index) => (
                        <button
                            type="button"
                            key={index}
                            onClick={() => setRating(index + 1)}
                            aria-label={`Rate ${index + 1} stars`}
                        >
                            <Star
                                className={`size-8 ${
                                    rating > index
                                        ? "text-green-400 fill-current"
                                        : "text-gray-300"
                                }`}
                            />
                        </button>
                    ))}
                </div>

                <textarea
                    className="w-full p-2 border border-gray-300 rounded-md mb-4 focus:outline-none focus:ring-2 focus:ring-green-400"
                    placeholder="Write your review (optional)"
                    rows={4}
                    maxLength={2000}
                    value={review}
                    onChange={event => setReview(event.target.value)}
                />

                <button
                    type="button"
                    disabled={submitting}
                    onClick={handleSubmit}
                    className="w-full bg-green-500 text-white py-2 rounded-md hover:bg-green-600 disabled:opacity-50"
                >
                    {submitting ? "SUBMITTING..." : "SUBMIT RATING"}
                </button>
            </div>
        </div>
    )
}

export default RatingModal
