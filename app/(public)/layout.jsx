'use client'
import Banner from "@/components/Banner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchProducts } from "@/lib/features/product/productSlice";
import { useUser, useAuth } from "@clerk/nextjs";
import { fetchCart, uploadCart } from "@/lib/features/cart/cartSlice";
import { fetchAddress } from "@/lib/features/address/addressSlice";
import { fetchUserRatings } from "@/lib/features/rating/ratingSlice";

export default function PublicLayout({ children }) {

    const dispatch = useDispatch()
    const { user } = useUser()
    const { getToken } = useAuth()

    const { cartItems } = useSelector((state)=>state.cart)
    const lastCartSnapshotRef = useRef(null)
    

    useEffect(()=>{
        dispatch(fetchProducts({}))
    },[])

    useEffect(()=>{
       if(user){
        dispatch(fetchCart({getToken}))
        dispatch(fetchAddress({getToken}))
        dispatch(fetchUserRatings({getToken}))
       }
    },[user])

    // Debounced/guarded cart sync — skip initial empty mount,
    // only upload when cartItems actually changed from last snapshot.
    useEffect(() => {
        if (!user) return
        const current = JSON.stringify(cartItems || {})
        if (lastCartSnapshotRef.current === null) {
            // First fire after user available — capture snapshot, don't upload
            lastCartSnapshotRef.current = current
            return
        }
        if (lastCartSnapshotRef.current === current) return
        lastCartSnapshotRef.current = current
        dispatch(uploadCart({ getToken }))
    }, [cartItems, user])

    return (
        <>
            <Banner />
            <Navbar />
            {children}
            <Footer />
        </>
    );
}
