import { clerkClient } from "@clerk/nextjs/server";

const authAdmin = async (userId) => {
    try {
        if (!userId) return false;

        const adminEmails = (process.env.ADMIN_EMAIL || "")
            .split(",")
            .map(email => email.trim().toLowerCase())
            .filter(Boolean);

        if (adminEmails.length === 0) {
            console.error("Admin authentication: ADMIN_EMAIL is not configured.");
            return false;
        }

        const client = await clerkClient();
        const user = await client.users.getUser(userId);

        const primaryEmail = user.primaryEmailAddress?.emailAddress
            ?.trim()
            .toLowerCase();

        if (!primaryEmail) return false;

        return adminEmails.includes(primaryEmail);
    } catch (error) {
        console.error("Admin authentication error:", error);
        return false;
    }
};

export default authAdmin;
