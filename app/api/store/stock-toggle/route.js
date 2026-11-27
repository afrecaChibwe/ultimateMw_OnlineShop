import authSeller from "@/middlewares/authSeller";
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

        const storeId = await authSeller(userId);

        if (!storeId) {
            return NextResponse.json(
                { error: "Not authorized" },
                { status: 403 }
            );
        }

        const { productId } = await request.json();

        if (!productId || typeof productId !== "string") {
            return NextResponse.json(
                { error: "A valid productId is required" },
                { status: 400 }
            );
        }

        const product = await prisma.product.findFirst({
            where: {
                id: productId,
                storeId,
            },
        });

        if (!product) {
            return NextResponse.json(
                { error: "Product not found" },
                { status: 404 }
            );
        }

        await prisma.product.update({
            where: { id: productId },
            data: { inStock: !product.inStock },
        });

        return NextResponse.json({
            message: "Product stock updated successfully",
            inStock: !product.inStock,
        });
    } catch (error) {
        console.error("Stock toggle error:", error);

        return NextResponse.json(
            { error: "Unable to update product stock" },
            { status: 500 }
        );
    }
}
