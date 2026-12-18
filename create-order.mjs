
const PRODUCTS = {
    1: { name: "Essential Oversized Tee", category: "T-Shirts", price: 3500, sizes: ["XS", "S", "M", "L", "XL"] },
    2: { name: "Classic Street T-Shirt", category: "T-Shirts", price: 2900, sizes: ["XS", "S", "M", "L", "XL"] },
    3: { name: "Premium Casual Shirt", category: "Shirts", price: 5200, sizes: ["XS", "S", "M", "L", "XL"] },
    4: { name: "Urban Fashion Shirt", category: "Shirts", price: 4800, sizes: ["XS", "S", "M", "L", "XL"] },
    5: { name: "Streetwear Shorts", category: "Shorts", price: 3900, sizes: ["S", "M", "L", "XL"] },
    6: { name: "Everyday Casual Shorts", category: "Shorts", price: 3200, sizes: ["S", "M", "L", "XL"] },
    7: { name: "Signature Fashion Cap", category: "Caps", price: 2200, sizes: ["One Size"] },
    8: { name: "Urban Baseball Cap", category: "Caps", price: 2500, sizes: ["One Size"] },
    9: { name: "Elegant Evening Frock", category: "Frocks", price: 6900, sizes: ["XS", "S", "M", "L", "XL"] },
    10: { name: "Modern Casual Frock", category: "Frocks", price: 5500, sizes: ["XS", "S", "M", "L", "XL"] },
    11: { name: "Classic Mini Skirt", category: "Skirts", price: 3500, sizes: ["XS", "S", "M", "L", "XL"] },
    12: { name: "Elegant Fashion Skirt", category: "Skirts", price: 4200, sizes: ["XS", "S", "M", "L", "XL"] }
};

const DELIVERY_FEE = 500;

function json(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: { "Content-Type": "application/json" }
    });
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function makeReference() {
    return "DM-" + crypto.randomUUID().replaceAll("-", "").slice(0, 10).toUpperCase();
}

function buildEmail(order) {
    const rows = order.items.map(item => `
        <tr>
            <td style="padding:12px;border-bottom:1px solid #352345">
                ${escapeHTML(item.name)}<br>
                <span style="color:#a997b9;font-size:12px">
                    Size: ${escapeHTML(item.size)} · Qty: ${item.quantity}
                </span>
            </td>
            <td style="padding:12px;border-bottom:1px solid #352345;text-align:right">
                LKR ${item.lineTotal.toLocaleString("en-US")}
            </td>
        </tr>
    `).join("");

    const deliveryDetails = order.delivery.method === "delivery"
        ? `${escapeHTML(order.delivery.address)}, ${escapeHTML(order.delivery.city)} ${escapeHTML(order.delivery.postalCode || "")}`
        : "Store pickup — details will be confirmed by DEMATCH.";

    return `
    <div style="margin:0;padding:30px 12px;background:#09060f;font-family:Arial,sans-serif;color:#f7f1ff">
      <div style="max-width:620px;margin:auto;background:#120b1c;border:1px solid #352345">
        <div style="padding:30px;text-align:center;background:#1b1028">
          <h1 style="margin:0;font-size:34px;letter-spacing:-2px;color:#bb83ff">DEMATCH</h1>
          <p style="font-size:11px;letter-spacing:3px;color:#a997b9">WEAR YOUR IDENTITY.</p>
        </div>

        <div style="padding:28px">
          <h2 style="color:#bb83ff">ORDER RECEIVED.</h2>
          <p>Hello ${escapeHTML(order.customer.name)},</p>
          <p style="color:#c8b9d6;line-height:1.7">
            Thank you for shopping with DEMATCH. We've received your order details.
            Our team will contact you if anything needs confirmation.
          </p>

          <div style="padding:15px;background:#1b1028;margin:22px 0">
            <p style="margin:0;color:#a997b9;font-size:11px">YOUR ORDER REFERENCE</p>
            <strong style="font-size:20px;color:#bb83ff">${order.reference}</strong>
          </div>

          <h3>ORDER SUMMARY</h3>
          <table style="width:100%;border-collapse:collapse;color:#f7f1ff;font-size:13px">
            ${rows}
          </table>

          <div style="padding:15px 0;border-bottom:1px solid #352345">
            <p>Subtotal: <strong style="float:right">LKR ${order.subtotal.toLocaleString("en-US")}</strong></p>
            <p>Delivery: <strong style="float:right">LKR ${order.deliveryFee.toLocaleString("en-US")}</strong></p>
            <p style="font-size:18px;color:#bb83ff">
              TOTAL: <strong style="float:right">LKR ${order.total.toLocaleString("en-US")}</strong>
            </p>
          </div>

          <h3>DELIVERY DETAILS</h3>
          <p style="color:#c8b9d6;line-height:1.7">${deliveryDetails}</p>

          <p style="color:#a997b9;font-size:12px;line-height:1.7">
            Payment has not been processed through this email confirmation.
            This message confirms receipt of your order details only.
          </p>

          <hr style="border:0;border-top:1px solid #352345;margin:25px 0">

          <p style="font-size:12px;color:#a997b9">
            Need help? Contact us at
            <a href="mailto:dematchlk@gmail.com" style="color:#bb83ff">dematchlk@gmail.com</a>
            or +94 77 293 3601.
          </p>

          <p style="text-align:center;color:#bb83ff;font-weight:bold;letter-spacing:2px">
            THANK YOU FOR CHOOSING DEMATCH.
          </p>
        </div>
      </div>
    </div>`;
}

export default async (request) => {
    if (request.method !== "POST") {
        return json({ error: "Method not allowed." }, 405);
    }

    const apiKey = process.env.RESEND_API_KEY;
    const fromEmail = process.env.EMAIL_FROM;

    if (!apiKey || !fromEmail) {
        return json({
            error: "Email service is not configured yet. Please try again later."
        }, 503);
    }

    let body;

    try {
        body = await request.json();
    } catch {
        return json({ error: "Invalid request data." }, 400);
    }

    const customer = body.customer || {};
    const delivery = body.delivery || {};

    if (
        typeof customer.name !== "string" ||
        customer.name.trim().length < 2 ||
        customer.name.length > 100 ||
        typeof customer.phone !== "string" ||
        customer.phone.trim().length < 7 ||
        customer.phone.length > 20 ||
        typeof customer.email !== "string" ||
        customer.email.length > 150 ||
        !validEmail(customer.email)
    ) {
        return json({ error: "Please check your customer details." }, 400);
    }

    if (!["delivery", "pickup"].includes(delivery.method)) {
        return json({ error: "Invalid delivery method." }, 400);
    }

    if (delivery.method === "delivery") {
        if (
            typeof delivery.address !== "string" ||
            delivery.address.trim().length < 5 ||
            delivery.address.length > 500 ||
            typeof delivery.city !== "string" ||
            delivery.city.trim().length < 2 ||
            delivery.city.length > 80
        ) {
            return json({ error: "Please enter a valid delivery address." }, 400);
        }
    }

    if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 20) {
        return json({ error: "Your order must contain valid items." }, 400);
    }

    const items = [];
    let subtotal = 0;

    for (const submitted of body.items) {
        const product = PRODUCTS[Number(submitted.id)];
        const quantity = Number(submitted.quantity);
        const size = submitted.size;

        if (
            !product ||
            !Number.isInteger(quantity) ||
            quantity < 1 ||
            quantity > 10 ||
            typeof size !== "string" ||
            !product.sizes.includes(size)
        ) {
            return json({ error: "One or more order items are invalid." }, 400);
        }

        const lineTotal = product.price * quantity;
        subtotal += lineTotal;

        items.push({
            id: Number(submitted.id),
            name: product.name,
            category: product.category,
            size,
            quantity,
            unitPrice: product.price,
            lineTotal
        });
    }

    const deliveryFee = delivery.method === "delivery" ? DELIVERY_FEE : 0;
    const total = subtotal + deliveryFee;

    const order = {
        reference: makeReference(),
        customer: {
            name: customer.name.trim(),
            email: customer.email.trim(),
            phone: customer.phone.trim()
        },
        delivery: {
            method: delivery.method,
            address: delivery.method === "delivery" ? delivery.address.trim() : "",
            city: delivery.method === "delivery" ? delivery.city.trim() : "",
            postalCode: typeof delivery.postalCode === "string"
                ? delivery.postalCode.slice(0, 15)
                : ""
        },
        items,
        subtotal,
        deliveryFee,
        total
    };

    const emailPayload = {
        from: fromEmail,
        to: [order.customer.email],
        reply_to: "dematchlk@gmail.com",
        subject: `DEMATCH order received — ${order.reference}`,
        html: buildEmail(order)
    };

    try {
        const emailResponse = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${apiKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(emailPayload)
        });

        const result = await emailResponse.json();

        if (!emailResponse.ok) {
            console.error("Resend error:", result);
            return json({
                error: "We could not send your confirmation email. Please try again."
            }, 502);
        }

        return json({
            success: true,
            reference: order.reference,
            message: "Your order details were received and the confirmation email was accepted by the email service."
        });

    } catch (error) {
        console.error("Email request failed:", error);
        return json({ error: "Email service temporarily unavailable." }, 502);
    }
};
