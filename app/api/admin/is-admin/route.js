import authAdmin from "@/middlewares/authAdmin"
import { getAuth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

// Check whether the signed-in user is an administrator
export async function GET(request) {
    try {
        const { userId } = getAuth(request)

        if (!userId) {
            return NextResponse.json(
                { isAdmin: false },
                { status: 401 }
            )
        }

        const isAdmin = await authAdmin(userId)

        if (!isAdmin) {
            return NextResponse.json(
                { isAdmin: false },
                { status: 403 }
            )
        }

        return NextResponse.json({ isAdmin: true })
    } catch (error) {
        console.error("Admin check error:", error)
        return NextResponse.json(
            { error: "Unable to verify administrator access" },
            { status: 500 }
        )
    }
}
