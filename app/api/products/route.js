import prisma from "@/lib/prisma"
import { NextResponse } from "next/server"

// Get products from active stores
export async function GET() {
    try {
        const products = await prisma.product.findMany({
            where: {
                inStock: true,
                store: {
                    is: { isActive: true }
                }
            },
            include: {
                rating: {
                    select: {
                        createdAt: true,
                        rating: true,
                        review: true,
                        user: {
                            select: {
                                name: true,
                                image: true
                            }
                        }
                    }
                },
                store: true
            },
            orderBy: { createdAt: "desc" }
        })

        return NextResponse.json({ products })
    } catch (error) {
        console.error("Products error:", error)
        return NextResponse.json(
            { error: "Unable to fetch products" },
            { status: 500 }
        )
    }
}
