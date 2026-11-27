import imagekit from "@/configs/imagekit"
import prisma from "@/lib/prisma"
import authSeller from "@/middlewares/authSeller"
import { getAuth } from "@clerk/nextjs/server"
import { NextResponse } from "next/server"

// Add a product to the authenticated seller's store
export async function POST(request) {
    try {
        const { userId } = getAuth(request)

        if (!userId) {
            return NextResponse.json(
                { error: "Not authorized" },
                { status: 401 }
            )
        }

        const storeId = await authSeller(userId)

        if (!storeId) {
            return NextResponse.json(
                { error: "Not authorized" },
                { status: 401 }
            )
        }

        const formData = await request.formData()

        const name = formData.get("name")?.toString().trim()
        const description = formData.get("description")?.toString().trim()
        const mrp = Number(formData.get("mrp"))
        const price = Number(formData.get("price"))
        const category = formData.get("category")?.toString().trim()
        const images = formData.getAll("images")

        if (
            !name || !description || !category ||
            !Number.isFinite(mrp) || mrp <= 0 ||
            !Number.isFinite(price) || price <= 0 ||
            price > mrp ||
            images.length < 1 ||
            images.some(image => typeof image.arrayBuffer !== "function")
        ) {
            return NextResponse.json(
                { error: "Invalid or missing product details" },
                { status: 400 }
            )
        }

        const imageUrls = await Promise.all(
            images.map(async image => {
                const buffer = Buffer.from(await image.arrayBuffer())

                const response = await imagekit.upload({
                    file: buffer,
                    fileName: image.name || "product-image",
                    folder: "products"
                })

                return imagekit.url({
                    path: response.filePath,
                    transformation: [
                        { quality: "auto" },
                        { format: "webp" },
                        { width: "1024" }
                    ]
                })
            })
        )

        const product = await prisma.product.create({
            data: {
                name,
                description,
                mrp,
                price,
                category,
                images: imageUrls,
                storeId
            }
        })

        return NextResponse.json({
            message: "Product added successfully",
            product
        })
    } catch (error) {
        console.error("Create product error:", error)
        return NextResponse.json(
            { error: "Unable to add product" },
            { status: 500 }
        )
    }
}

// Get products belonging to the authenticated seller
export async function GET(request) {
    try {
        const { userId } = getAuth(request)

        if (!userId) {
            return NextResponse.json(
                { error: "Not authorized" },
                { status: 401 }
            )
        }

        const storeId = await authSeller(userId)

        if (!storeId) {
            return NextResponse.json(
                { error: "Not authorized" },
                { status: 401 }
            )
        }

        const products = await prisma.product.findMany({
            where: { storeId },
            orderBy: { createdAt: "desc" }
        })

        return NextResponse.json({ products })
    } catch (error) {
        console.error("Get seller products error:", error)
        return NextResponse.json(
            { error: "Unable to fetch products" },
            { status: 500 }
        )
    }
}
