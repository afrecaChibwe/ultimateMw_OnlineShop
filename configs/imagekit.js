import ImageKit from "imagekit";

// Defensive init — do NOT throw at module load.
// Auth guards run first; if they pass, the caller gets a clear error.
let imagekit = null;

const pk = process.env.IMAGEKIT_PUBLIC_KEY;
const sk = process.env.IMAGEKIT_PRIVATE_KEY;
const url = process.env.IMAGEKIT_URL_ENDPOINT;

if (pk && sk && url) {
    try {
        imagekit = new ImageKit({
            publicKey: pk,
            privateKey: sk,
            urlEndpoint: url,
        });
    } catch (e) {
        console.error("[imagekit] Initialization failed:", e.message);
    }
} else {
    const missing = [];
    if (!pk) missing.push("IMAGEKIT_PUBLIC_KEY");
    if (!sk) missing.push("IMAGEKIT_PRIVATE_KEY");
    if (!url) missing.push("IMAGEKIT_URL_ENDPOINT");
    console.warn("[imagekit] Not configured. Missing:", missing.join(", "));
}

export default imagekit;
