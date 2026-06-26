import { supabase } from "@/lib/supabase";
import type { Tag } from "@/types";

export const tagsService = {
  async list(userId: string): Promise<Tag[]> {
    const { data, error } = await supabase
      .from("tags")
      .select("*")
      .eq("user_id", userId)
      .order("nombre", { ascending: true });
    if (error) throw error;
    return data as Tag[];
  },

  async create(userId: string, nombre: string, color: string): Promise<Tag> {
    const { data, error } = await supabase
      .from("tags")
      .insert({ user_id: userId, nombre, color })
      .select("*")
      .single();
    if (error) throw error;
    return data as Tag;
  },

  async update(id: string, input: Partial<Pick<Tag, "nombre" | "color">>): Promise<Tag> {
    const { data, error } = await supabase.from("tags").update(input).eq("id", id).select("*").single();
    if (error) throw error;
    return data as Tag;
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from("tags").delete().eq("id", id);
    if (error) throw error;
  }
};
