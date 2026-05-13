import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);
const fromEmail = process.env.RESEND_FROM_EMAIL || "Bag It Up <onboarding@resend.dev>";
const adminEmail = process.env.ADMIN_EMAIL || "";

export async function sendOrderConfirmation(
  to: string,
  orderNumber: string,
  total: number,
  items: { name: string; quantity: number }[],
  customerName?: string
) {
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

    if (adminEmail && adminEmail !== to) {
      await sendAdminNotification(orderNumber, total, items, customerName || to);
    }
  } catch (error) {
    console.error("Failed to send order email:", error);
  }
}

async function sendAdminNotification(
  orderNumber: string,
  total: number,
  items: { name: string; quantity: number }[],
  customerEmail: string
) {
  try {
    await resend.emails.send({
      from: fromEmail,
      to: adminEmail,
      subject: `New Order — ${orderNumber} | Bag It Up`,
      html: `
        <div style="max-width:600px;margin:0 auto;font-family:Georgia,serif;background:#0a0a0a;padding:40px 30px;color:white">
          <h1 style="font-size:20px;letter-spacing:3px;text-align:center;margin-bottom:8px;color:#c9a96e">NEW ORDER</h1>
          <h2 style="font-size:16px;color:white;text-align:center;font-weight:300;margin-bottom:24px;letter-spacing:2px">${orderNumber}</h2>
          <hr style="border:none;border-top:1px solid #333;margin:24px 0" />
          <div style="background:#1a1a1a;padding:20px;margin-bottom:20px">
            <p style="font-size:13px;color:#c9a96e;margin:0 0 4px">CUSTOMER</p>
            <p style="font-size:15px;color:white;margin:0">${customerEmail}</p>
          </div>
          <div style="background:#1a1a1a;padding:20px;margin-bottom:20px">
            <p style="font-size:13px;color:#c9a96e;margin:0 0 8px">ITEMS</p>
            ${items.map((i) => `<p style="font-size:14px;color:white;margin:0 0 4px">${i.name} × ${i.quantity}</p>`).join("")}
          </div>
          <div style="text-align:right;padding:20px;background:#1a1a1a">
            <p style="font-size:13px;color:#c9a96e;margin:0 0 4px">TOTAL</p>
            <p style="font-size:20px;color:#c9a96e;font-weight:600;margin:0">₹${total.toLocaleString("en-IN")}</p>
          </div>
        </div>
      `,
    });
  } catch (error) {
    console.error("Failed to send admin notification:", error);
  }
}
