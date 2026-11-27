import authAdmin from "@/middlewares/authAdmin";
import { getAuth } from "@clerk/nextjs/server";
import {NextResponse } from "next/server";

//Auth Admin
export async function GET(request) {
    try {
        const {userId} = getAuth(request)
        const isAdmin = await authAdmin(userId)

        if(!isAdmin){
            return NextRequest.json({error : 'not authorized'}, {status: 400})
        }

        return NextResponse.json({isAdmin})
    } catch (error) {
        console.error(error);
        return NextResponse.json({error : error.code || error.message}, {status: 400}) 
    }
}