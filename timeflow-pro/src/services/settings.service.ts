import { supabase } from "@/lib/supabase";
import type { AppThemeMode, Settings } from "@/types";

export const settingsService = {
  async get(userId: string): Promise<Settings | null> {
    const { data, error } = await supabase.from("settings").select("*").eq("user_id", userId).maybeSingle();
    if (error) throw error;
    return data as Settings | null;
  },

  async updateTheme(userId: string, theme: AppThemeMode): Promise<void> {
    const { error } = await supabase
      .from("settings")
      .upsert({ user_id: userId, theme }, { onConflict: "user_id" });
    if (error) throw error;
  }
};
