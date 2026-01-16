import { NextResponse } from "next/server";
import Redis from "ioredis";

const redis = new Redis(process.env.REDIS_URL!);

// Type definitions
interface SeatHoldRequest {
    showKey: string;
    hallKey: string;
    seats: string[];
    ttlSeconds?: number;
}

interface ReleaseHoldRequest {
    holdId: string;
}

// keys
const seatKey = (showKey: string, hallKey: string, seat: string) =>
    `hold:${showKey}:${hallKey}:${seat}`;

function holdId() {
    return `hold_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

// Type guard for SeatHoldRequest
function isSeatHoldRequest(body: unknown): body is SeatHoldRequest {
    return (
        typeof body === "object" &&
        body !== null &&
        typeof (body as Record<string, unknown>).showKey === "string" &&
        typeof (body as Record<string, unknown>).hallKey === "string" &&
        Array.isArray((body as Record<string, unknown>).seats)
    );
}

// Type guard for ReleaseHoldRequest
function isReleaseHoldRequest(body: unknown): body is ReleaseHoldRequest {
    return (
        typeof body === "object" &&
        body !== null &&
        typeof (body as Record<string, unknown>).holdId === "string"
    );
}

// POST /api/seat-hold  => hold seats
export async function POST(req: Request) {
    const body = await req.json() as unknown;

    if (!isSeatHoldRequest(body)) {
        return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
    }

    const { showKey, hallKey } = body;
    const seats = body.seats.filter((x): x is string => true);
    const ttlSeconds = typeof body.ttlSeconds === "number" ? body.ttlSeconds : 300;

    if (seats.length === 0) {
        return NextResponse.json({ message: "No seats provided" }, { status: 400 });
    }

    const id = holdId();
    const now = Date.now();
    const expiresAt = new Date(now + ttlSeconds * 1000).toISOString();

    // atomic: check + set all using Lua
    const lua = `local ttl = tonumber(ARGV[1])
    local holdId = ARGV[2]

    -- check if any seat already held
    for i = 1, #KEYS do
      if redis.call("EXISTS", KEYS[i]) == 1 then
        return {0, KEYS[i]}
      end
    end

    -- set all holds
    for i = 1, #KEYS do
      redis.call("SET", KEYS[i], holdId, "EX", ttl)
    end

    return {1, ""}
  `;

    const keys = seats.map((s) => seatKey(showKey, hallKey, s));
    const result = (await redis.eval(lua, keys.length, ...keys, ttlSeconds, id)) as [number, string];

    if (result[0] !== 1) {
        return NextResponse.json(
            { message: "Some selected seats are currently reserved. Try other seats or try again in a few minutes." },
            { status: 409 }
        );
    }

    return NextResponse.json({ holdId: id, expiresAt }, { status: 200 });
}

// GET /api/seat-hold?showKey=...&hallKey=... => list reserved seats
export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const showKey = searchParams.get("showKey");
    const hallKey = searchParams.get("hallKey");

    if (!showKey || !hallKey) {
        return NextResponse.json({ reservedSeats: [] }, { status: 200 });
    }

    try {
        // Scan holds for this show+hall
        // In production, prefer a SET index to avoid SCAN; but this is simple for now.
        const pattern = `hold:${showKey}:${hallKey}:*`;
        let cursor = "0";
        const seats: string[] = [];

        do {
            const [next, keys] = (await redis.scan(cursor, "MATCH", pattern, "COUNT", 500)) as [
                string,
                string[]
            ];
            cursor = next;
            for (const k of keys) {
                const parts = k.split(":");
                const seatLabel = parts[parts.length - 1];
                seats.push(seatLabel);
            }
        } while (cursor !== "0");

        return NextResponse.json({ reservedSeats: seats }, { status: 200 });
    } catch (error) {
        console.error("Error fetching reserved seats:", error);
        return NextResponse.json({ reservedSeats: [] }, { status: 200 });
    }
}

// DELETE /api/seat-hold => release held seats
export async function DELETE(req: Request) {
    try {
        const body = await req.json() as unknown;

        if (!isReleaseHoldRequest(body)) {
            return NextResponse.json({ message: "Invalid payload" }, { status: 400 });
        }

        const { holdId } = body;

        // Find and delete all keys with this holdId
        const pattern = `hold:*`;
        let cursor = "0";
        let deletedCount = 0;

        do {
            const [next, keys] = (await redis.scan(cursor, "MATCH", pattern, "COUNT", 500)) as [
                string,
                string[]
            ];
            cursor = next;

            for (const key of keys) {
                const value = await redis.get(key);
                if (value === holdId) {
                    await redis.del(key);
                    deletedCount++;
                }
            }
        } while (cursor !== "0");

        return NextResponse.json({
            message: "Hold released successfully",
            deletedCount
        }, { status: 200 });
    } catch (error) {
        console.error("Error releasing hold:", error);
        return NextResponse.json({ message: "Failed to release hold" }, { status: 500 });
    }
}
