import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

/**
 * The public tracking page's one question: what is the state of this order? No sign-in: the order number and the
 * tracking token in its notes are the credentials. Invalid credentials answer null, like an unknown order.
 */
export const getTrackedOrder = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => z.object({ order: z.string().max(40), token: z.string().max(40) }).parse(input))
  .handler(async ({ data }) => {
    const { loadTrackedOrder } = await import("./order-lookup.server");
    try { return await loadTrackedOrder(data.order, data.token); } catch { throw new Error("Order lookup unavailable"); }
  });
