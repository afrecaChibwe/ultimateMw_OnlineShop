'use client'

import { useAuth } from "@clerk/nextjs"
import { XIcon } from "lucide-react"
import { useState } from "react"
import { toast } from "react-hot-toast"
import { useDispatch } from "react-redux"
import axios from "axios"
import { addAddress } from "@/lib/features/address/addressSlice"

const AddressModal = ({ setShowAddressModal }) => {
    const { getToken } = useAuth()
    const dispatch = useDispatch()

    const [address, setAddress] = useState({
        name: "",
        email: "",
        street: "",
        city: "",
        state: "",
        zip: "",
        country: "",
        phone: "",
    })

    const [submitting, setSubmitting] = useState(false)

    const handleAddressChange = (event) => {
        setAddress(previous => ({
            ...previous,
            [event.target.name]: event.target.value,
        }))
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        if (submitting) return

        setSubmitting(true)

        try {
            const token = await getToken()

            const { data } = await axios.post(
                "/api/address",
                { address },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            )

            dispatch(addAddress(data.newAddress))
            toast.success(data.message || "Address saved successfully")
            setShowAddressModal(false)
        } catch (error) {
            toast.error(
                error?.response?.data?.error ||
                error?.response?.data?.message ||
                error.message
            )
        } finally {
            setSubmitting(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 bg-white/60 backdrop-blur h-screen flex items-center justify-center overflow-y-auto">
            <form
                onSubmit={handleSubmit}
                className="relative flex flex-col gap-5 text-slate-700 w-full max-w-sm mx-6 bg-white p-6 rounded-xl shadow-lg my-6"
            >
                <button
                    type="button"
                    onClick={() => setShowAddressModal(false)}
                    aria-label="Close address form"
                    className="absolute top-4 right-4"
                >
                    <XIcon size={24} />
                </button>

                <h2 className="text-3xl">
                    Add New <span className="font-semibold">Address</span>
                </h2>

                {[
                    ["name", "Full name", "text"],
                    ["email", "Email address", "email"],
                    ["street", "Street", "text"],
                    ["city", "City", "text"],
                    ["state", "State / Region", "text"],
                    ["zip", "Postal code", "text"],
                    ["country", "Country", "text"],
                    ["phone", "Phone number", "tel"],
                ].map(([name, placeholder, type]) => (
                    <input
                        key={name}
                        name={name}
                        type={type}
                        value={address[name]}
                        onChange={handleAddressChange}
                        placeholder={placeholder}
                        required
                        className="p-2 px-4 outline-none border border-slate-200 rounded w-full"
                    />
                ))}

                <button
                    type="submit"
                    disabled={submitting}
                    className="bg-slate-800 text-white text-sm font-medium py-2.5 rounded-md hover:bg-slate-900 disabled:opacity-50"
                >
                    {submitting ? "SAVING..." : "SAVE ADDRESS"}
                </button>
            </form>
        </div>
    )
}

export default AddressModal
