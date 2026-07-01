import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

// Service role client — bypasses RLS entirely
function getServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient(url, serviceKey);
}

export async function POST(req: NextRequest) {
  try {
    const { promoterId, bookingId, amount, promoterTier } = await req.json();

    if (!promoterId || !bookingId || !amount || amount <= 0) {
      return NextResponse.json({ error: "Invalid parameters" }, { status: 400 });
    }

    const supabase = getServiceClient();

    // Fetch current balances
    const { data: user, error: fetchError } = await supabase
      .from("users")
      .select("wallet_balance, total_earnings")
      .eq("id", promoterId)
      .single();

    if (fetchError || !user) {
      return NextResponse.json({ error: "Promoter not found: " + fetchError?.message }, { status: 404 });
    }

    const newBalance = (user.wallet_balance || 0) + amount;
    const newEarnings = (user.total_earnings || 0) + amount;

    // Update wallet balance + total earnings
    const { error: updateError } = await supabase
      .from("users")
      .update({ wallet_balance: newBalance, total_earnings: newEarnings })
      .eq("id", promoterId);

    if (updateError) {
      return NextResponse.json({ error: "Update failed: " + updateError.message }, { status: 500 });
    }

    // Insert wallet transaction record
    const { error: txError } = await supabase.from("wallets").insert({
      user_id: promoterId,
      transaction_type: "credit",
      amount: amount,
      balance_after: newBalance,
      description: `Booking #${bookingId} - Commission (${(promoterTier || 1) * 10}%)`,
      booking_id: bookingId,
    });

    if (txError) {
      // Wallet transaction failed but balance was updated — log it but don't fail
      console.error("Wallet TX insert failed:", txError.message);
    }

    return NextResponse.json({
      success: true,
      newBalance,
      newEarnings,
    });
  } catch (err: any) {
    console.error("credit-wallet error:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
