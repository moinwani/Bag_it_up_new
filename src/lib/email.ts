import { Resend } from "resend";

// Lazy init: module-scope `new Resend(undefined)` throws and breaks builds
// in environments without the key.
let _resend: Resend | null = null;
function getResend() {
  if (!process.env.RESEND_API_KEY) return null;
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY);
  return _resend;
}
const fromEmail = process.env.RESEND_FROM_EMAIL || "Bag It Up <onboarding@resend.dev>";
const adminEmail = process.env.ADMIN_EMAIL || "";

interface OrderData {
  customerName: string;
  customerEmail: string;
  deliveryMethod?: "delivery" | "pickup";
  orderNumber: string;
  subtotal?: number;
  deliveryFee?: number;
  total: number;
  items: { name: string; quantity: number; price: number; color?: string }[];
  shipping: {
    street: string; landmark?: string; city: string; state: string; zipCode: string; phone: string;
  };
}

export async function sendOrderConfirmation(data: OrderData) {
  try {
    const resend = getResend();
    if (!resend) return;

    // Pickup customers may not leave an email — the admin notification below still goes out.
    if (!data.customerEmail) {
      if (adminEmail) await sendAdminNotification(data);
      return;
    }

    const now = new Date();
    const estimatedDelivery = new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);
    const deliveryDate = estimatedDelivery.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
    const isPickup = data.deliveryMethod === "pickup";

    await resend.emails.send({
      from: fromEmail,
      to: data.customerEmail,
      subject: `Order Confirmed #${data.orderNumber} | Bag It Up`,
      html: `
        <div style="max-width:600px;margin:0 auto;font-family:Georgia,serif;background:#fdfbf7;padding:40px 30px">
          <div style="text-align:center;margin-bottom:24px">
            <div style="font-size:24px;letter-spacing:3px;color:#0a0a0a;margin-bottom:4px">BAG <span style="font-weight:300">IT UP</span></div>
            <div style="font-size:11px;letter-spacing:4px;color:#c9a96e;text-transform:uppercase">Luxury Fashion</div>
          </div>
          <hr style="border:none;border-top:1px solid #e8e0d5;margin:24px 0" />
          <p style="color:#c9a96e;text-align:center;font-size:11px;letter-spacing:2px;text-transform:uppercase;margin-bottom:8px">Order Confirmed</p>
          <p style="color:#0a0a0a;text-align:center;font-size:20px;font-weight:600;margin-bottom:4px;letter-spacing:1px">${data.orderNumber}</p>
          <p style="color:#8b7d6b;text-align:center;font-size:14px;margin-bottom:24px">${now.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
          <p style="color:#0a0a0a;text-align:center;font-size:15px;margin-bottom:24px;line-height:1.6">
            Dear ${data.customerName.split(" ")[0]},<br/>thank you for choosing Bag It Up. Your order has been placed successfully.
          </p>
          <div style="background:white;padding:24px;border:1px solid #e8e0d5;margin-bottom:24px">
            <p style="font-size:11px;color:#c9a96e;text-transform:uppercase;letter-spacing:2px;margin:0 0 12px">Your Order</p>
            ${data.items.map((i) => `
              <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #f5f0eb">
                <span style="font-size:14px;color:#0a0a0a">${i.name}${i.color ? ` (${i.color})` : ""} × ${i.quantity}</span>
                <span style="font-size:14px;color:#0a0a0a">₹${(i.price * i.quantity).toLocaleString("en-IN")}</span>
              </div>
            `).join("")}
            ${typeof data.deliveryFee === "number" ? `
              <div style="display:flex;justify-content:space-between;padding:8px 0">
                <span style="font-size:14px;color:#0a0a0a">Delivery</span>
                <span style="font-size:14px;color:${data.deliveryFee === 0 ? "#15803d" : "#0a0a0a"}">${data.deliveryFee === 0 ? "FREE" : `₹${data.deliveryFee}`}</span>
              </div>
            ` : ""}
            <div style="display:flex;justify-content:space-between;padding-top:16px;margin-top:8px;border-top:1px solid #e8e0d5">
              <span style="font-size:15px;color:#0a0a0a;font-weight:600">Total</span>
              <span style="font-size:15px;color:#0a0a0a;font-weight:600">₹${data.total.toLocaleString("en-IN")}</span>
            </div>
            <p style="font-size:11px;color:#8b7d6b;margin:8px 0 0;text-align:right">Incl. of all taxes</p>
          </div>
          ${isPickup ? `
          <div style="background:white;padding:24px;border:1px solid #e8e0d5;margin-bottom:24px">
            <p style="font-size:11px;color:#c9a96e;text-transform:uppercase;letter-spacing:2px;margin:0 0 12px">Pickup From Our Shop</p>
            <p style="font-size:14px;color:#0a0a0a;margin:0;line-height:1.6">
              We&rsquo;ll hold your order for 3 days at our shop in Lalbazar, near Eves Garden School, Srinagar.<br/>
              Pay when you collect (cash or UPI).<br/><br/>
              ${data.customerName} &middot; ${data.shipping.phone}
            </p>
          </div>
          ` : `
          <div style="background:white;padding:24px;border:1px solid #e8e0d5;margin-bottom:24px">
            <p style="font-size:11px;color:#c9a96e;text-transform:uppercase;letter-spacing:2px;margin:0 0 12px">Shipping Address</p>
            <p style="font-size:14px;color:#0a0a0a;margin:0;line-height:1.6">
              ${data.customerName}<br/>
              ${data.shipping.street}<br/>
              ${data.shipping.landmark ? `Landmark: ${data.shipping.landmark}<br/>` : ""}
              ${data.shipping.city}, ${data.shipping.state} ${data.shipping.zipCode}<br/>
              ${data.shipping.phone}
            </p>
          </div>
          <div style="background:#0a0a0a;padding:20px;text-align:center;margin-bottom:20px">
            <p style="color:#c9a96e;font-size:13px;margin:0 0 4px">Estimated Delivery</p>
            <p style="color:white;font-size:16px;margin:0">${deliveryDate}</p>
          </div>
          `}
          <p style="color:#8b7d6b;font-size:12px;text-align:center;line-height:1.8">
            We will notify you via WhatsApp when your order ships.<br/>
            For any questions, reply to this email.<br/><br/>
            <span style="color:#0a0a0a;font-size:13px">With care,<br/>Bag It Up</span>
          </p>
        </div>
      `,
    });

    if (adminEmail) {
      await sendAdminNotification(data);
    }
  } catch (error) {
    console.error("Failed to send order email:", error);
  }
}

async function sendAdminNotification(data: OrderData) {
  try {
    const resend = getResend();
    if (!resend) return;
    const isPickup = data.deliveryMethod === "pickup";
    await resend.emails.send({
      from: fromEmail,
      to: adminEmail,
      subject: `New Order #${data.orderNumber}${isPickup ? " — PICKUP" : ""} — ${data.customerName} | Bag It Up`,
      html: `
        <div style="max-width:600px;margin:0 auto;font-family:Georgia,serif;background:#0a0a0a;padding:40px 30px;color:white">
          <div style="text-align:center;margin-bottom:24px">
            <div style="font-size:16px;letter-spacing:3px;color:#c9a96e;margin-bottom:4px">NEW ORDER</div>
            <div style="font-size:14px;color:white;letter-spacing:2px">${data.orderNumber}</div>
            ${isPickup ? `<div style="display:inline-block;margin-top:10px;background:#c9a96e;color:#0a0a0a;font-weight:700;font-size:13px;letter-spacing:2px;padding:6px 14px">PICKUP — HOLD AT SHOP 3 DAYS</div>` : ""}
          </div>
          <div style="background:#1a1a1a;padding:20px;margin-bottom:16px">
            <p style="font-size:11px;color:#c9a96e;text-transform:uppercase;letter-spacing:2px;margin:0 0 8px">Customer</p>
            <p style="font-size:15px;color:white;margin:0 0 4px">${data.customerName}</p>
            <p style="font-size:13px;color:#8b7d6b;margin:0 0 4px">${data.customerEmail}</p>
            <p style="font-size:13px;color:#8b7d6b;margin:0">${data.shipping.phone}</p>
          </div>
          ${isPickup ? `
          <div style="background:#1a1a1a;padding:20px;margin-bottom:16px">
            <p style="font-size:11px;color:#c9a96e;text-transform:uppercase;letter-spacing:2px;margin:0 0 8px">Pickup Order</p>
            <p style="font-size:13px;color:white;margin:0;line-height:1.6">Customer collects from the shop and pays there (cash or UPI). Hold for 3 days.</p>
          </div>
          ` : `
          <div style="background:#1a1a1a;padding:20px;margin-bottom:16px">
            <p style="font-size:11px;color:#c9a96e;text-transform:uppercase;letter-spacing:2px;margin:0 0 8px">Shipping Address</p>
            <p style="font-size:13px;color:white;margin:0;line-height:1.6">
              ${data.shipping.street}<br/>
              ${data.shipping.landmark ? `Landmark: ${data.shipping.landmark}<br/>` : ""}
              ${data.shipping.city}, ${data.shipping.state} ${data.shipping.zipCode}
            </p>
          </div>
          `}
          <div style="background:#1a1a1a;padding:20px;margin-bottom:16px">
            <p style="font-size:11px;color:#c9a96e;text-transform:uppercase;letter-spacing:2px;margin:0 0 8px">Items</p>
            ${data.items.map((i) => `
              <div style="display:flex;justify-content:space-between;padding:4px 0;font-size:13px">
                <span style="color:white">${i.name}${i.color ? ` (${i.color})` : ""} × ${i.quantity}</span>
                <span style="color:#8b7d6b">₹${(i.price * i.quantity).toLocaleString("en-IN")}</span>
              </div>
            `).join("")}
          </div>
          <div style="text-align:right;padding:20px;background:#1a1a1a">
            ${typeof data.deliveryFee === "number" ? `<p style="font-size:12px;color:#8b7d6b;margin:0 0 6px">Delivery: ${data.deliveryFee === 0 ? "FREE" : `₹${data.deliveryFee}`}</p>` : ""}
            <p style="font-size:11px;color:#c9a96e;text-transform:uppercase;letter-spacing:2px;margin:0 0 4px">Total (incl. taxes)</p>
            <p style="font-size:22px;color:#c9a96e;font-weight:600;margin:0">₹${data.total.toLocaleString("en-IN")}</p>
          </div>
        </div>
      `,
    });
  } catch (error) {
    console.error("Failed to send admin notification:", error);
  }
}
