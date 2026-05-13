import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const fromEmail = process.env.RESEND_FROM_EMAIL || "Bag It Up <onboarding@resend.dev>";

export async function sendOrderConfirmation(to: string, orderNumber: string, total: number, items: { name: string; quantity: number }[]) {
  try {
    await resend.emails.send({
      from: fromEmail,
      to,
      subject: `Order Confirmed — ${orderNumber} | Bag It Up`,
      html: `
        <div style="max-width:600px;margin:0 auto;font-family:Georgia,serif;background:#fdfbf7;padding:40px 30px">
          <h1 style="font-size:24px;letter-spacing:3px;text-align:center;margin-bottom:8px;color:#0a0a0a">BAG <span style="font-weight:300">IT UP</span></h1>
          <hr style="border:none;border-top:1px solid #e8e0d5;margin:24px 0" />
          <h2 style="font-size:18px;color:#0a0a0a;text-align:center;margin-bottom:8px">Order Confirmed</h2>
          <p style="color:#8b7d6b;text-align:center;font-size:14px;margin-bottom:24px">Thank you for your purchase.</p>
          <div style="background:white;padding:24px;border:1px solid #e8e0d5;margin-bottom:24px">
            <p style="font-size:13px;color:#8b7d6b;margin:0 0 4px">Order Number</p>
            <p style="font-size:16px;color:#0a0a0a;font-weight:600;margin:0 0 16px;letter-spacing:1px">${orderNumber}</p>
            ${items.map((i) => `<p style="font-size:14px;color:#0a0a0a;margin:0 0 4px">${i.name} × ${i.quantity}</p>`).join("")}
            <hr style="border:none;border-top:1px solid #e8e0d5;margin:16px 0" />
            <p style="font-size:16px;color:#0a0a0a;font-weight:600;margin:0;text-align:right">₹${total.toLocaleString("en-IN")}</p>
          </div>
          <p style="color:#8b7d6b;font-size:12px;text-align:center">We'll notify you when your order ships.<br/>Bag It Up — Luxury Fashion Bags</p>
        </div>
      `,
    });
  } catch (error) {
    console.error("Failed to send order email:", error);
  }
}
