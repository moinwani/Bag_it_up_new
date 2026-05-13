import { NextRequest, NextResponse } from "next/server";
import { sendOrderConfirmation } from "@/lib/email";

export async function POST(request: NextRequest) {
  try {
    const { email, orderNumber, total, items, customerName } = await request.json();
    await sendOrderConfirmation(email, orderNumber, total, items, customerName);
    return NextResponse.json({ message: "Email sent" });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
