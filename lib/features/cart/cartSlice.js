import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import axios from 'axios'

export const uploadCart = createAsyncThunk(
    'cart/uploadCart',
    async ({ getToken }, thunkAPI) => {
        try {
            const cartItems = thunkAPI.getState().cart.cartItems
            const token = await getToken()

            await axios.post(
                '/api/cart',
                { cart: cartItems },
                { headers: { Authorization: `Bearer ${token}` } }
            )

            return true
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data || { message: error.message }
            )
        }
    }
)

export const fetchCart = createAsyncThunk(
    'cart/fetchCart',
    async ({ getToken }, thunkAPI) => {
        try {
            const token = await getToken()
            const { data } = await axios.get('/api/cart', {
                headers: { Authorization: `Bearer ${token}` }
            })
            return data
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data || { message: error.message }
            )
        }
    }
)

const cartSlice = createSlice({
    name: 'cart',
    initialState: {
        total: 0,
        cartItems: {},
    },
    reducers: {
        addToCart: (state, action) => {
            const { productId } = action.payload
            if (!productId) return

            state.cartItems[productId] = (state.cartItems[productId] || 0) + 1
            state.total += 1
        },
        removeFromCart: (state, action) => {
            const { productId } = action.payload
            if (!state.cartItems[productId]) return

            state.cartItems[productId] -= 1
            state.total -= 1

            if (state.cartItems[productId] === 0) {
                delete state.cartItems[productId]
            }
        },
        deleteItemFromCart: (state, action) => {
            const { productId } = action.payload
            state.total -= state.cartItems[productId] || 0
            delete state.cartItems[productId]
        },
        clearCart: (state) => {
            state.cartItems = {}
            state.total = 0
        },
    },
    extraReducers: (builder) => {
        builder.addCase(fetchCart.fulfilled, (state, action) => {
            state.cartItems = action.payload?.cart || {}
            state.total = Object.values(state.cartItems).reduce(
                (total, quantity) => total + Number(quantity || 0),
                0
            )
        })
    },
})

export const {
    addToCart,
    removeFromCart,
    clearCart,
    deleteItemFromCart,
} = cartSlice.actions

export default cartSlice.reducer
