import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { AUTH_BYPASS, readPreviewCart } from "@/lib/dev-auth";

export function useCart() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ["cart", user?.id],
    enabled: !!user,
    queryFn: async () => {
      if (AUTH_BYPASS) return readPreviewCart() as never[];
      const { data, error } = await supabase
        .from("cart_items")
        .select(
          "id, quantity, project_id, projects(id, title, occasion, template_id, size, cover_type, page_count, status, design, updated_at)",
        )
        .order("created_at");
      if (error) throw error;
      return data ?? [];
    },
  });
}

export function useAddToCart() {
  const qc = useQueryClient();
  const { user } = useAuth();
  return async (projectId: string) => {
    if (!user) throw new Error("Please sign in first");
    const { error } = await supabase
      .from("cart_items")
      .upsert(
        { user_id: user.id, project_id: projectId, quantity: 1 },
        { onConflict: "user_id,project_id", ignoreDuplicates: true },
      );
    if (error) throw error;
    await qc.invalidateQueries({ queryKey: ["cart"] });
  };
}
