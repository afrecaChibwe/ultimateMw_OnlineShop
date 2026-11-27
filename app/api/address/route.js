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

        const address = await request.json();

        if (!address || typeof address !== "object" || Array.isArray(address)) {
            return NextResponse.json(
                { error: "Invalid address information" },
                { status: 400 }
            );
        }

        const fields = [
            "name",
            "email",
            "street",
            "city",
            "state",
            "zip",
            "country",
            "phone",
        ];

        for (const field of fields) {
            if (
                typeof address[field] !== "string" ||
                !address[field].trim()
            ) {
                return NextResponse.json(
                    { error: `A valid ${field} is required` },
                    { status: 400 }
                );
            }
        }

        const newAddress = await prisma.address.create({
            data: {
                name: address.name.trim(),
                email: address.email.trim(),
                street: address.street.trim(),
                city: address.city.trim(),
                state: address.state.trim(),
                zip: address.zip.trim(),
                country: address.country.trim(),
                phone: address.phone.trim(),
                userId,
            },
        });

        return NextResponse.json({
            message: "Address added successfully",
            newAddress,
        });
    } catch (error) {
        console.error("Address creation error:", error);

        return NextResponse.json(
            { error: "Unable to save address" },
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

        const addresses = await prisma.address.findMany({
            where: { userId },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json({ addresses });
    } catch (error) {
        console.error("Address fetch error:", error);

        return NextResponse.json(
            { error: "Unable to fetch addresses" },
            { status: 500 }
        );
    }
}
