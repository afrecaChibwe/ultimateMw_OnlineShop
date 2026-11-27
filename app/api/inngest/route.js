import { server } from "inngest/next";
import { inngest } from "../../../inngest/client";
import { deleteCouponOnExpiry, syncUserCreation, syncUserDeletion, syncUserUpdation } from "@/inngest/functions";

//Create an API tat serves zero functions
export const {GET, POST, PUT } = serve({
    client : inngest,
    functions : [
        /*your functions will be passed here later*/
        syncUserCreation,
        syncUserUpdation,
        syncUserDeletion,
        deleteCouponOnExpiry
    ],
});