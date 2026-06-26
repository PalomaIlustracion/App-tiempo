import { supabase } from "@/lib/supabase";
import type { Goals } from "@/types";

export const goalsService = {
  async get(userId: string): Promise<Goals | null> {
    const { data, error } = await supabase.from("goals").select("*").eq("user_id", userId).maybeSingle();
    if (error) throw error;
    return data as Goals | null;
  },

  async upsert(userId: string, weeklyMinutes: number, monthlyMinutes: number): Promise<Goals> {
    const { data, error } = await supabase
      .from("goals")
      .upsert(
        { user_id: userId, weekly_goal_minutes: weeklyMinutes, monthly_goal_minutes: monthlyMinutes },
        { onConflict: "user_id" }
      )
      .select("*")
      .single();
    if (error) throw error;
    return data as Goals;
  }
};
