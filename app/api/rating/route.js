import prisma from "@/lib/prisma";
import { getAuth } from "@clerk/nextjs/server";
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

        const { orderId, productId, rating, review } = await request.json();

        if (
            typeof orderId !== "string" ||
            typeof productId !== "string" ||
            !Number.isInteger(rating) ||
            rating < 1 ||
            rating > 5 ||
            typeof review !== "string"
        ) {
            return NextResponse.json(
                { error: "Invalid rating information" },
                { status: 400 }
            );
        }

        if (review.length > 2000) {
            return NextResponse.json(
                { error: "Review is too long" },
                { status: 400 }
            );
        }

        const order = await prisma.order.findFirst({
            where: {
                id: orderId,
                userId,
                status: "DELIVERED",
                orderItems: {
                    some: { productId },
                },
            },
        });

        if (!order) {
            return NextResponse.json(
                { error: "A delivered order containing this product is required" },
                { status: 403 }
            );
        }

        const existingRating = await prisma.rating.findUnique({
            where: {
                userId_productId_orderId: {
                    userId,
                    productId,
                    orderId,
                },
            },
        });

        if (existingRating) {
            return NextResponse.json(
                { error: "Product already rated for this order" },
                { status: 409 }
            );
        }

        const newRating = await prisma.rating.create({
            data: {
                userId,
                productId,
                rating,
                review: review.trim(),
                orderId,
            },
        });

        return NextResponse.json({
            message: "Rating added successfully",
            rating: newRating,
        });
    } catch (error) {
        console.error("Rating creation error:", error);

        if (error.code === "P2002") {
            return NextResponse.json(
                { error: "Product already rated for this order" },
                { status: 409 }
            );
        }

        return NextResponse.json(
            { error: "Unable to add rating" },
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

        const ratings = await prisma.rating.findMany({
            where: { userId },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json({ ratings });
    } catch (error) {
        console.error("Rating fetch error:", error);

        return NextResponse.json(
            { error: "Unable to fetch ratings" },
            { status: 500 }
        );
    }
}
