import { getAuth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

// Add a new address
export async function POST(request) {
    try {
        const { userId } = getAuth(request);

        if (!userId) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { address } = await request.json();

        if (!address || typeof address !== "object" || Array.isArray(address)) {
            return NextResponse.json(
                { error: "Invalid address information" },
                { status: 400 }
            );
        }

        const newAddress = await prisma.address.create({
            data: {
                ...address,
                userId
            }
        });

        return NextResponse.json({
            message: "Address added successfully",
            newAddress
        });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: error.code || error.message },
            { status: 400 }
        );
    }
}

// Get all addresses for a user
export async function GET(request) {
    try {
        const { userId } = getAuth(request);

        if (!userId) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const addresses = await prisma.address.findMany({
            where: { userId }
        });

        return NextResponse.json({ addresses });
    } catch (error) {
        console.error(error);
        return NextResponse.json(
            { error: error.code || error.message },
            { status: 400 }
        );
    }
}
