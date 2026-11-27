import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';
import { neonConfig } from "@neondatabase/serverless";

import { ws } from "ws";
neonConfig.webSocketConstructor = ws;

// To work in environments (Cloudflare Workers, Vercel Edge, etc.), enable querying over fetch
neonConfig.poolQueryViaFetch = true;

// Type definitions

// Declare global {
//        var prisma: PrismaClient | Undefined
// }

const connectionString = `${process.env.DATABASE_URL}`;

const adapter = new PrismaNeon({ connectionString });
const prisma = global.prisma || new PrismaClient(process.env.NEXT_RUNTIME === "edge" ? { adapter } : {});

if(process.env.NEXT_RUNTIME === 'edge') global.prisma = prisma;

export default prisma;