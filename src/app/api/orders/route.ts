
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// GET: Fetch all orders
export async function GET() {
  try {
    const orders = await prisma.order.findMany({
      orderBy: {
        createdAt: "desc",
      },
      include: {
        history: {
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("GET /api/orders error:", error);

    return NextResponse.json(
      { error: "Failed to fetch orders." },
      { status: 500 }
    );
  }
}

// POST: Create a new order
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const customerName = String(body.customerName || "").trim();
    const email = String(body.email || "").trim();
    const service = String(body.service || "").trim();

    if (!customerName || !email || !service) {
      return NextResponse.json(
        {
          error: "Customer name, email and service are required.",
        },
        { status: 400 }
      );
    }

    const now = new Date();

    const latest = await prisma.order.findFirst({
      orderBy: {
        createdAt: "desc",
      },
      select: {
        reference: true,
      },
    });

    const nextNumber = latest
      ? Number(latest.reference.replace("PT-", "")) + 1
      : 1001;

    const order = await prisma.order.create({
      data: {
        reference: `PT-${nextNumber}`,
        customerName,
        email,
        service,
        receivedOn: now,
        stage: "RECEIVED",
        stageSince: now,
        dueDate: body.dueDate
          ? new Date(`${body.dueDate}T00:00:00.000Z`)
          : null,

        history: {
          create: {
            action: "ORDER_CREATED",
            fromStage: null,
            toStage: "RECEIVED",
            actor: "Admin",
            reason: "New order created",
          },
        },
      },
      include: {
        history: true,
      },
    });

    return NextResponse.json(
      { order },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/orders error:", error);

    return NextResponse.json(
      { error: "Could not create order." },
      { status: 500 }
    );
  }
}
