
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

// GET: Fetch one order with complete history
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        history: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error("GET order error:", error);

    return NextResponse.json(
      { error: "Failed to fetch order" },
      { status: 500 }
    );
  }
}

// PATCH: Update order stage and record history
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();

    const newStage = String(body.stage || "").trim();
    const actor = String(body.actor || "Admin").trim();
    const reason = body.reason
      ? String(body.reason).trim()
      : null;

    const allowedStages = [
      "RECEIVED",
      "DOCS_CHECKED",
      "SUBMITTED",
      "ISSUED",
      "DELIVERED",
      "ON_HOLD",
    ];

    if (!allowedStages.includes(newStage)) {
      return NextResponse.json(
        { error: "Invalid order stage" },
        { status: 400 }
      );
    }

    const existingOrder = await prisma.order.findUnique({
      where: { id: params.id },
    });

    if (!existingOrder) {
      return NextResponse.json(
        { error: "Order not found" },
        { status: 404 }
      );
    }

    if (existingOrder.stage === newStage) {
      return NextResponse.json({
        order: existingOrder,
        message: "Stage is already selected",
      });
    }

    const now = new Date();

    const updatedOrder = await prisma.$transaction(async (tx) => {
      const order = await tx.order.update({
        where: { id: params.id },
        data: {
          stage: newStage,
          stageSince: now,
          heldFrom:
            newStage === "ON_HOLD"
              ? existingOrder.stage
              : newStage === "RECEIVED"
                ? null
                : existingOrder.heldFrom,
          holdReason:
            newStage === "ON_HOLD"
              ? reason
              : newStage === "RECEIVED"
                ? null
                : existingOrder.holdReason,
        },
      });

      await tx.orderHistory.create({
        data: {
          orderId: params.id,
          action: newStage === "ON_HOLD"
            ? "ORDER_ON_HOLD"
            : "STAGE_CHANGED",
          fromStage: existingOrder.stage,
          toStage: newStage,
          actor: actor || "Admin",
          reason,
        },
      });

      return order;
    });

    return NextResponse.json({
      order: updatedOrder,
      message: "Order updated successfully",
    });
  } catch (error) {
    console.error("PATCH order error:", error);

    return NextResponse.json(
      { error: "Failed to update order" },
      { status: 500 }
    );
  }
}

