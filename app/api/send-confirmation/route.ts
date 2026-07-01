import { Resend } from "resend";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const { guestName, guestEmail, clubName, tableName, bookingDate, reference, depositPaid, balanceDue, selectedDrinks } = await req.json();
    const drinks: {name:string;price:number}[] = selectedDrinks || [];

    if (!guestEmail || !reference) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      // Email not configured — skip silently so booking still completes
      console.log("RESEND_API_KEY not set, skipping email");
      return NextResponse.json({ skipped: true });
    }

    const resend = new Resend(apiKey);

    const formattedDate = new Date(bookingDate).toLocaleDateString("en-NG", {
      weekday: "long", day: "numeric", month: "long", year: "numeric"
    });

    const formatNaira = (n: number) =>
      new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(n);

    const { error } = await resend.emails.send({
      from: "BOOKT <onboarding@resend.dev>",
      to: guestEmail,
      subject: `Booking Confirmed — ${clubName} on ${formattedDate}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
        <body style="margin:0;padding:0;background:#000;font-family:'Helvetica Neue',Arial,sans-serif;color:#fff;">
          <table width="100%" cellpadding="0" cellspacing="0" style="background:#000;padding:40px 20px;">
            <tr><td align="center">
              <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">

                <!-- Logo -->
                <tr><td align="center" style="padding-bottom:32px;">
                  <h1 style="color:#D4AF37;font-size:36px;font-weight:900;letter-spacing:8px;margin:0;text-shadow:0 0 20px rgba(212,175,55,0.4);">BOOKT</h1>
                  <p style="color:#9ca3af;margin:8px 0 0;font-size:14px;">Nigeria's #1 VIP Table Booking Platform</p>
                </td></tr>

                <!-- Success banner -->
                <tr><td style="background:linear-gradient(135deg,#1a1200,#2d1f00);border:1px solid rgba(212,175,55,0.5);border-radius:12px;padding:32px;text-align:center;margin-bottom:24px;">
                  <div style="width:64px;height:64px;background:#D4AF37;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:32px;margin-bottom:16px;">✓</div>
                  <h2 style="color:#D4AF37;font-size:24px;margin:0 0 8px;">Your Table is Confirmed!</h2>
                  <p style="color:#d1d5db;margin:0;font-size:16px;">Hi ${guestName}, your VIP table is locked in.</p>
                </td></tr>

                <!-- Booking details -->
                <tr><td style="padding-top:24px;">
                  <table width="100%" cellpadding="0" cellspacing="0" style="background:rgba(17,24,39,0.9);border:1px solid rgba(212,175,55,0.2);border-radius:12px;overflow:hidden;">
                    <tr><td style="padding:20px 24px;border-bottom:1px solid rgba(212,175,55,0.1);">
                      <p style="color:#9ca3af;font-size:11px;text-transform:uppercase;letter-spacing:2px;margin:0 0 4px;">Venue</p>
                      <p style="color:#fff;font-size:18px;font-weight:bold;margin:0;">${clubName}</p>
                    </td></tr>
                    <tr><td style="padding:20px 24px;border-bottom:1px solid rgba(212,175,55,0.1);">
                      <p style="color:#9ca3af;font-size:11px;text-transform:uppercase;letter-spacing:2px;margin:0 0 4px;">Table</p>
                      <p style="color:#fff;font-size:16px;margin:0;">${tableName}</p>
                    </td></tr>
                    <tr><td style="padding:20px 24px;border-bottom:1px solid rgba(212,175,55,0.1);">
                      <p style="color:#9ca3af;font-size:11px;text-transform:uppercase;letter-spacing:2px;margin:0 0 4px;">Date</p>
                      <p style="color:#D4AF37;font-size:16px;font-weight:bold;margin:0;">${formattedDate}</p>
                    </td></tr>
                    <tr><td style="padding:20px 24px;border-bottom:1px solid rgba(212,175,55,0.1);">
                      <p style="color:#9ca3af;font-size:11px;text-transform:uppercase;letter-spacing:2px;margin:0 0 4px;">Deposit Paid</p>
                      <p style="color:#10b981;font-size:18px;font-weight:bold;margin:0;">${formatNaira(depositPaid)}</p>
                    </td></tr>
                    <tr><td style="padding:20px 24px;border-bottom:1px solid rgba(212,175,55,0.1);">
                      <p style="color:#9ca3af;font-size:11px;text-transform:uppercase;letter-spacing:2px;margin:0 0 4px;">Balance Due at Venue</p>
                      <p style="color:#f59e0b;font-size:18px;font-weight:bold;margin:0;">${formatNaira(balanceDue)}</p>
                    </td></tr>
                    ${drinks.length > 0 ? `
                    <tr><td style="padding:20px 24px;border-bottom:1px solid rgba(212,175,55,0.1);">
                      <p style="color:#9ca3af;font-size:11px;text-transform:uppercase;letter-spacing:2px;margin:0 0 10px;">🍾 Requested Bottles (pay at venue)</p>
                      ${drinks.map(d => `<p style="color:#d1d5db;font-size:14px;margin:0 0 6px;display:flex;justify-content:space-between;"><span>${d.name}</span><span style="color:#D4AF37;">${formatNaira(d.price)}</span></p>`).join("")}
                      <p style="color:#6b7280;font-size:12px;margin:10px 0 0;">Have these ready on arrival — paid at the venue</p>
                    </td></tr>` : ""}
                    <tr><td style="padding:20px 24px;background:rgba(212,175,55,0.05);">
                      <p style="color:#9ca3af;font-size:11px;text-transform:uppercase;letter-spacing:2px;margin:0 0 4px;">Booking Reference</p>
                      <p style="color:#D4AF37;font-size:16px;font-weight:bold;font-family:monospace;letter-spacing:2px;margin:0;">${reference}</p>
                    </td></tr>
                  </table>
                </td></tr>

                <!-- Instructions -->
                <tr><td style="padding-top:24px;">
                  <table width="100%" cellpadding="0" cellspacing="0" style="background:rgba(17,24,39,0.6);border:1px solid rgba(212,175,55,0.15);border-radius:12px;padding:24px;">
                    <tr><td>
                      <p style="color:#D4AF37;font-weight:bold;font-size:16px;margin:0 0 16px;">What to do next:</p>
                      <p style="color:#9ca3af;margin:0 0 10px;font-size:14px;line-height:1.6;">✓ &nbsp;Save this email for your records</p>
                      <p style="color:#9ca3af;margin:0 0 10px;font-size:14px;line-height:1.6;">✓ &nbsp;Show your booking reference at the venue entrance</p>
                      <p style="color:#9ca3af;margin:0 0 10px;font-size:14px;line-height:1.6;">✓ &nbsp;Pay the balance (${formatNaira(balanceDue)}) on arrival</p>
                      <p style="color:#9ca3af;margin:0;font-size:14px;line-height:1.6;">✓ &nbsp;Arrive on time — tables are held for 30 minutes</p>
                    </td></tr>
                  </table>
                </td></tr>

                <!-- Support -->
                <tr><td style="padding-top:32px;text-align:center;color:#6b7280;font-size:13px;">
                  <p style="margin:0 0 8px;">Need help? WhatsApp us: <a href="https://wa.me/2349135945211" style="color:#D4AF37;text-decoration:none;">+234 913 594 5211</a></p>
                  <p style="margin:0;color:#4b5563;font-size:12px;">© ${new Date().getFullYear()} BOOKT · Abuja, Nigeria</p>
                </td></tr>

              </table>
            </td></tr>
          </table>
        </body>
        </html>
      `,
    });

    if (error) {
      console.error("Resend error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("send-confirmation error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
