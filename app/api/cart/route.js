import { getAuth } from "@clerk/nextjs/server";
import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(request) {
    try {
        const { userId } = getAuth(request);

        if (!userId) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { cart } = await request.json();

        if (
            !cart ||
            typeof cart !== "object" ||
            Array.isArray(cart)
        ) {
            return NextResponse.json(
                { error: "Invalid cart data" },
                { status: 400 }
            );
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { id: true },
        });

        if (!user) {
            return NextResponse.json(
                { error: "User record not found" },
                { status: 404 }
            );
        }

        await prisma.user.update({
            where: { id: userId },
            data: { cart },
        });

        return NextResponse.json({
            message: "Cart updated successfully",
        });
    } catch (error) {
        console.error("Cart update error:", error);

        return NextResponse.json(
            { error: "Unable to update cart" },
            { status: 500 }
        );
    }
}

export async function GET(request) {
    try {
        const { userId } = getAuth(request);

        if (!userId) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { cart: true },
        });

        if (!user) {
            return NextResponse.json(
                { error: "User record not found" },
                { status: 404 }
            );
        }

        return NextResponse.json({
            cart: user.cart,
        });
    } catch (error) {
        console.error("Cart fetch error:", error);

        return NextResponse.json(
            { error: "Unable to fetch cart" },
            { status: 500 }
        );
    }
}
