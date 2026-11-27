import prisma from "@/lib/prisma";

const authSeller = async (userId) => {
    try {
        if (!userId) return false;

        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: { store: true },
        });

        if (!user?.store) return false;

        if (
            user.store.status !== "approved" ||
            !user.store.isActive
        ) {
            return false;
        }

        return user.store.id;
    } catch (error) {
        console.error("Seller authentication error:", error);
        return false;
    }
};

export default authSeller;
