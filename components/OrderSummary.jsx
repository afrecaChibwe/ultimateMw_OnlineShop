'use client'

import { PlusIcon, SquarePenIcon, XIcon } from 'lucide-react'
import { useState } from 'react'
import AddressModal from './AddressModal'
import { useDispatch, useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import { Protect, useAuth, useUser } from '@clerk/nextjs'
import axios from 'axios'
import { fetchCart } from '@/lib/features/cart/cartSlice'

const OrderSummary = ({ totalPrice = 0, items = [] }) => {
    const { user } = useUser()
    const { getToken } = useAuth()
    const dispatch = useDispatch()
    const router = useRouter()

    const currency = process.env.NEXT_PUBLIC_CURRENCY_SYMBOL || 'MK'
    const addressList = useSelector(state => state.address.list || [])

    const [paymentMethod, setPaymentMethod] = useState('COD')
    const [selectedAddress, setSelectedAddress] = useState(null)
    const [showAddressModal, setShowAddressModal] = useState(false)
    const [couponCodeInput, setCouponCodeInput] = useState('')
    const [coupon, setCoupon] = useState(null)
    const [applyingCoupon, setApplyingCoupon] = useState(false)
    const [submitting, setSubmitting] = useState(false)

    const subtotal = Number(totalPrice) || 0
    const discountPercent = Math.min(
        100,
        Math.max(0, Number(coupon?.discount) || 0)
    )
    const discountAmount = coupon
        ? subtotal * discountPercent / 100
        : 0

    const handleCouponCode = async (event) => {
        event.preventDefault()

        if (applyingCoupon || submitting) return

        if (!user) {
            toast.error('Please login to use a coupon')
            return
        }

        if (!couponCodeInput.trim()) {
            toast.error('Please enter a coupon code')
            return
        }

        setApplyingCoupon(true)

        try {
            const token = await getToken()

            const { data } = await axios.post(
                '/api/coupon',
                { code: couponCodeInput.trim() },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            )

            if (!data.coupon) {
                throw new Error('Invalid coupon response')
            }

            setCoupon(data.coupon)
            toast.success('Coupon applied successfully')
        } catch (error) {
            toast.error(
                error.response?.data?.error ||
                error.message ||
                'Unable to apply coupon'
            )
        } finally {
            setApplyingCoupon(false)
        }
    }

    const handlePlaceOrder = async () => {
        if (submitting) return

        if (!user) {
            toast.error('Please login to place an order')
            return
        }

        if (!items.length) {
            toast.error('Your cart is empty')
            return
        }

        if (!selectedAddress) {
            toast.error('Please select a delivery address')
            return
        }

        setSubmitting(true)

        try {
            const token = await getToken()

            const orderData = {
                addressId: selectedAddress.id,
                items: items.map(item => ({
                    id: item.id,
                    quantity: item.quantity,
                })),
                paymentMethod,
            }

            if (coupon?.code) {
                orderData.couponCode = coupon.code
            }

            const { data } = await axios.post(
                '/api/orders',
                orderData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            )

            if (paymentMethod === 'PAYCHANGU') {
                if (!data.checkoutUrl) {
                    throw new Error('PayChangu checkout URL was not returned')
                }

                window.location.href = data.checkoutUrl
                return
            }

            toast.success(data.message || 'Order placed successfully')
            dispatch(fetchCart({ getToken }))
            router.push('/orders')
        } catch (error) {
            toast.error(
                error.response?.data?.error ||
                error.message ||
                'Unable to place order'
            )
            setSubmitting(false)
        }
    }

    return (
        <div className="w-full max-w-lg lg:max-w-[340px] bg-slate-50/30 border border-slate-200 text-slate-500 text-sm rounded-xl p-5 sm:p-7">
            <h2 className="text-xl font-medium text-slate-600">
                Payment Summary
            </h2>

            <p className="text-slate-400 text-xs my-4">
                Payment Method
            </p>

            <div className="flex gap-2 items-center">
                <input
                    type="radio"
                    id="COD"
                    name="payment"
                    value="COD"
                    onChange={() => setPaymentMethod('COD')}
                    checked={paymentMethod === 'COD'}
                    className="accent-gray-500"
                />
                <label htmlFor="COD" className="cursor-pointer">
                    Cash on Delivery (COD)
                </label>
            </div>

            <div className="flex gap-2 items-center mt-2">
                <input
                    type="radio"
                    id="PAYCHANGU"
                    name="payment"
                    value="PAYCHANGU"
                    onChange={() => setPaymentMethod('PAYCHANGU')}
                    checked={paymentMethod === 'PAYCHANGU'}
                    className="accent-gray-500"
                />
                <label htmlFor="PAYCHANGU" className="cursor-pointer">
                    PayChangu (Airtel Money, TNM Mpamba and Cards)
                </label>
            </div>

            <div className="flex gap-2 items-center mt-2">
                <input
                    type="radio"
                    id="BANK_TRANSFER"
                    name="payment"
                    value="BANK_TRANSFER"
                    onChange={() => setPaymentMethod('BANK_TRANSFER')}
                    checked={paymentMethod === 'BANK_TRANSFER'}
                    className="accent-gray-500"
                />
                <label htmlFor="BANK_TRANSFER" className="cursor-pointer">
                    Bank Transfer
                </label>
            </div>

            {paymentMethod === 'BANK_TRANSFER' && (
                <div className="mt-3 p-4 rounded-lg border border-orange-200 bg-orange-50 text-slate-700">
                    <p className="font-semibold mb-2">Bank Transfer Details</p>
                    <p><strong>Bank:</strong> {process.env.NEXT_PUBLIC_BANK_NAME || 'National Bank of Malawi'}</p>
                    <p><strong>Account Name:</strong> {process.env.NEXT_PUBLIC_BANK_ACCOUNT_NAME || 'Alfred Chibweza'}</p>
                    <p><strong>Account Number:</strong> {process.env.NEXT_PUBLIC_BANK_ACCOUNT || '1008304935'}</p>
                    <p><strong>Branch:</strong> {process.env.NEXT_PUBLIC_BANK_BRANCH || 'Lilongwe 3'}</p>
                    <p className="mt-3 text-sm">
                        Please use the payment reference shown after placing your order.
                        Your order will remain pending until payment is confirmed.
                    </p>
                </div>
            )}

            <div className="my-4 py-4 border-y border-slate-200 text-slate-400">
                <p>Delivery Address</p>

                {selectedAddress ? (
                    <div className="flex gap-2 items-center justify-between mt-2">
                        <div>
                            <p className="font-medium text-slate-600">
                                {selectedAddress.name}
                            </p>
                            <p>
                                {selectedAddress.street}, {selectedAddress.city},
                                {' '}{selectedAddress.state}, {selectedAddress.zip}
                            </p>
                            <p>{selectedAddress.phone}</p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setSelectedAddress(null)}
                            aria-label="Change selected address"
                        >
                            <SquarePenIcon size={18} />
                        </button>
                    </div>
                ) : (
                    <div>
                        {addressList.length > 0 && (
                            <select
                                className="border border-slate-400 p-2 w-full my-3 outline-none rounded bg-white"
                                value=""
                                onChange={(event) => {
                                    const address = addressList.find(
                                        item => item.id === event.target.value
                                    )
                                    if (address) setSelectedAddress(address)
                                }}
                            >
                                <option value="" disabled>
                                    Select Address
                                </option>

                                {addressList.map((address, index) => (
                                    <option
                                        key={address.id || index}
                                        value={address.id}
                                    >
                                        {address.name}, {address.city}, {address.state}, {address.zip}
                                    </option>
                                ))}
                            </select>
                        )}

                        <button
                            type="button"
                            className="flex items-center gap-1 text-slate-600 mt-1"
                            onClick={() => setShowAddressModal(true)}
                        >
                            Add Address <PlusIcon size={18} />
                        </button>
                    </div>
                )}
            </div>

            <div className="pb-4 border-b border-slate-200">
                <div className="flex justify-between">
                    <div className="flex flex-col gap-1 text-slate-400">
                        <p>Subtotal:</p>
                        <p>Shipping:</p>
                        {coupon && <p>Coupon:</p>}
                    </div>

                    <div className="flex flex-col gap-1 font-medium text-right">
                        <p>{currency}{subtotal.toLocaleString()}</p>
                        <p>
                            <Protect plan="plus" fallback={`${currency}5`}>
                                Free
                            </Protect>
                        </p>
                        {coupon && (
                            <p>-{currency}{discountAmount.toFixed(2)}</p>
                        )}
                    </div>
                </div>

                {!coupon ? (
                    <form
                        onSubmit={handleCouponCode}
                        className="flex justify-center gap-3 mt-3"
                    >
                        <input
                            onChange={event => setCouponCodeInput(event.target.value)}
                            value={couponCodeInput}
                            type="text"
                            placeholder="Coupon Code"
                            maxLength={50}
                            className="border border-slate-400 p-1.5 rounded w-full outline-none"
                        />

                        <button
                            type="submit"
                            disabled={applyingCoupon || submitting}
                            className="bg-slate-600 text-white px-3 rounded hover:bg-slate-800 disabled:opacity-50"
                        >
                            {applyingCoupon ? 'Checking...' : 'Apply'}
                        </button>
                    </form>
                ) : (
                    <div className="w-full flex flex-wrap items-center justify-center gap-2 text-xs mt-2">
                        <p>
                            Code: <span className="font-semibold ml-1">
                                {coupon.code}
                            </span>
                        </p>
                        <p>{coupon.description}</p>

                        <button
                            type="button"
                            onClick={() => setCoupon(null)}
                            aria-label="Remove coupon"
                            disabled={submitting}
                        >
                            <XIcon size={18} className="hover:text-red-700" />
                        </button>
                    </div>
                )}
            </div>

            <div className="flex justify-between py-4">
                <p>Total:</p>
                <p className="font-medium text-right">
                    <Protect
                        plan="plus"
                        fallback={`${currency}${(
                            subtotal + (subtotal > 0 ? 5 : 0) - discountAmount
                        ).toFixed(2)}`}
                    >
                        {currency}{(subtotal - discountAmount).toFixed(2)}
                    </Protect>
                </p>
            </div>

            <button
                type="button"
                onClick={handlePlaceOrder}
                disabled={submitting || !items.length}
                className="w-full bg-slate-700 text-white py-2.5 rounded hover:bg-slate-900 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {submitting ? 'Processing...' : 'Place Order'}
            </button>

            {showAddressModal && (
                <AddressModal
                    setShowAddressModal={setShowAddressModal}
                />
            )}
        </div>
    )
}

export default OrderSummary
