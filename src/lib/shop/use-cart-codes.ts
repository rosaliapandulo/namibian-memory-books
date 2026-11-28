import { useCallback, useEffect, useState } from "react";
import { checkCoupon, checkGiftCard, type CheckResult } from "./check-client";

export interface CodeState {
  /** The code the server accepted, or "" when none is applied. */
  code: string;
  cents: number;
  /** Amount the server last worked out this for; a different amount means it must be asked again. */
  checkedFor: number;
  message: string;
  checking: boolean;
}

const EMPTY: CodeState = { code: "", cents: 0, checkedFor: -1, message: "", checking: false };

function message(r: CheckResult): string {
  return r.kind === "refused" ? r.reason : r.kind === "ok" ? "" : r.message;
}

/**
 * Coupon and gift card codes for the cart, always confirmed by the server routes.
 * afterBulkCents is what the coupon is worked out on; the gift card is worked out on what is left after
 * the coupon plus delivery. When those amounts change (quantity, delivery) an applied code is asked again.
 * A code the server cannot check right now is simply not applied: the order can still be placed without it.
 */
export function useCartCodes(afterBulkCents: number, deliveryCents: number, active: boolean) {
  const [coupon, setCoupon] = useState<CodeState>(EMPTY);
  const [gift, setGift] = useState<CodeState>(EMPTY);

  const giftDue = Math.max(0, afterBulkCents - coupon.cents + deliveryCents);

  const applyCoupon = useCallback(async (input: string) => {
    setCoupon((c) => ({ ...c, checking: true, message: "" }));
    const r = await checkCoupon(input, afterBulkCents);
    setCoupon(r.kind === "ok" ? { code: r.code, cents: r.cents, checkedFor: afterBulkCents, message: "", checking: false } : { ...EMPTY, message: message(r) });
  }, [afterBulkCents]);

  const applyGift = useCallback(async (input: string) => {
    setGift((g) => ({ ...g, checking: true, message: "" }));
    const r = await checkGiftCard(input, giftDue);
    setGift(r.kind === "ok" ? { code: r.code, cents: r.cents, checkedFor: giftDue, message: "", checking: false } : { ...EMPTY, message: message(r) });
  }, [giftDue]);

  const removeCoupon = useCallback(() => setCoupon(EMPTY), []);
  const removeGift = useCallback(() => setGift(EMPTY), []);

  // Ask again when the amount a coupon was checked for has changed.
  useEffect(() => {
    if (!active || !coupon.code || coupon.checkedFor === afterBulkCents) return;
    let stale = false;
    void checkCoupon(coupon.code, afterBulkCents).then((r) => {
      if (stale) return;
      if (r.kind === "ok") setCoupon({ code: r.code, cents: r.cents, checkedFor: afterBulkCents, message: "", checking: false });
      else if (r.kind === "refused") setCoupon({ ...EMPTY, message: `Coupon ${coupon.code} was taken off. ${r.reason}` });
      else setCoupon((c) => ({ ...c, checkedFor: afterBulkCents, checking: false, message: `${r.message} The shop checks it again when you order.` }));
    });
    return () => { stale = true; };
  }, [active, coupon.code, coupon.checkedFor, afterBulkCents]);

  useEffect(() => {
    if (!active || !gift.code || gift.checkedFor === giftDue) return;
    let stale = false;
    void checkGiftCard(gift.code, giftDue).then((r) => {
      if (stale) return;
      if (r.kind === "ok") setGift({ code: r.code, cents: r.cents, checkedFor: giftDue, message: "", checking: false });
      else if (r.kind === "refused") setGift({ ...EMPTY, message: `Gift card ${gift.code} was taken off. ${r.reason}` });
      else setGift((g) => ({ ...g, checkedFor: giftDue, checking: false, message: `${r.message} The shop checks it again when you order.` }));
    });
    return () => { stale = true; };
  }, [active, gift.code, gift.checkedFor, giftDue]);

  return { coupon, gift, giftDue, applyCoupon, applyGift, removeCoupon, removeGift };
}
