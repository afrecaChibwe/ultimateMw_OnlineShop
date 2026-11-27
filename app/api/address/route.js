import { getAuth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

// Add new Address
export async function POST(request) {
        try {
                const { userId } = getAuth(request)
                const { addresses } = await request.json()

                addresss.userId = userId

                const newAddress = await prisma.addresss.create({
                        data: addresss
                })

                return NextResponse.json({message: 'Address added successfully'})
        } catch (error) {
                console.error(error);
                return NextResponse.json({error : error.code || error.message}, {status : 400});
        }
}

// Get all addresses for a user
export async function GET(request) {
        try {
                const { userId } = getAuth(request)

                const addresses  = await prisma.address.findMany({
                        where: {userId}
                })

                return NextResponse.json({addresses})
        } catch (error) {
                console.error(error);
                return NextResponse.json({error : error.code || error.message}, {status : 400});
        }
}
