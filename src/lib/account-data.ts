import { AUTH_BYPASS, readPreviewOrders, removePreviewItem, setPreviewQuantity } from "@/lib/dev-auth";
// Signed-in customer and administrator data hooks. Row-level security limits
// customers to their own rows; administrators read every order through the
// same policies (has_role('admin')).
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import type { OrderStatus } from "@/lib/order-status";

const ORDER_COLUMNS =
  "id, order_number, status, payment_status, payment_method, total_cents, subtotal_cents, delivery_cents, delivery_method, recipient_name, email, phone, address_line1, address_line2, town, region, postal_code, customer_notes, admin_notes, created_at, order_items(id, title, size, cover_type, page_count, quantity, line_total_cents)";

export function useMyProjects() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["projects", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("projects")
        .select("id, title, occasion, size, cover_type, page_count, status, updated_at")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useMyOrders() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["orders", user?.id],
    enabled: !!user,
    queryFn: async () => {
      if (AUTH_BYPASS) return readPreviewOrders() as never[];
      const { data, error } = await supabase
        .from("orders")
        .select(ORDER_COLUMNS)
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useAllOrders(enabled: boolean) {
  return useQuery({
    queryKey: ["admin-orders"],
    enabled,
    queryFn: async () => {
      if (AUTH_BYPASS) return readPreviewOrders() as never[]; // preview mode: the orders of this browser
      const { data, error } = await supabase
        .from("orders")
        .select(ORDER_COLUMNS)
        .order("created_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return data ?? [];
    },
  });
}

export type OrderRow = NonNullable<ReturnType<typeof useMyOrders>["data"]>[number];

export function useUpdateOrder() {
  const qc = useQueryClient();
  return async (
    id: string,
    patch: { status?: OrderStatus; payment_status?: string; admin_notes?: string | null },
  ) => {
    if (AUTH_BYPASS) {
      const { updatePreviewOrder } = await import("@/lib/order-proofs/preview-orders");
      updatePreviewOrder(id, patch);
    } else {
      const { error } = await supabase.from("orders").update(patch).eq("id", id);
      if (error) throw error;
    }
    await qc.invalidateQueries({ queryKey: ["admin-orders"] });
  };
}

export function useCartActions() {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: ["cart"] });
  return {
    async setQuantity(id: string, quantity: number) {
      if (AUTH_BYPASS) { setPreviewQuantity(id, quantity); await refresh(); return; }
      const { error } = await supabase.from("cart_items").update({ quantity }).eq("id", id);
      if (error) throw error;
      await refresh();
    },
    async remove(id: string) {
      if (AUTH_BYPASS) { removePreviewItem(id); await refresh(); return; }
      const { error } = await supabase.from("cart_items").delete().eq("id", id);
      if (error) throw error;
      await refresh();
    },
  };
}
