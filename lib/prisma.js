import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaNeon } from '@prisma/adapter-neon';
import { neonConfig } from "@neondatabase/serverless";
import WebSocket from "ws";

neonConfig.webSocketConstructor = WebSocket;
neonConfig.poolQueryViaFetch = true;

const connectionString = `${process.env.DATABASE_URL}`;
const adapter = new PrismaNeon({ connectionString });

// Always use the Neon adapter — avoids the native query engine,
// which has no Android arm64 binary.
const prisma = global.prisma || new PrismaClient({ adapter });

if (process.env.NEXT_RUNTIME === 'edge') global.prisma = prisma;

export default prisma;
