import { supabase } from "@/lib/supabase";
import type { SessionFilters, TimeSession, TimeSessionInput } from "@/types";

const SESSION_SELECT = "*, project:projects(*), tags:session_tags(tag:tags(*))";

function normalizeSession(raw: any): TimeSession {
  return {
    ...raw,
    tags: (raw.tags ?? []).map((t: any) => t.tag).filter(Boolean)
  };
}

export const sessionsService = {
  async getRunning(userId: string): Promise<TimeSession | null> {
    const { data, error } = await supabase
      .from("time_sessions")
      .select(SESSION_SELECT)
      .eq("user_id", userId)
      .eq("is_running", true)
      .maybeSingle();
    if (error) throw error;
    return data ? normalizeSession(data) : null;
  },

  async startTimer(userId: string, projectId: string): Promise<TimeSession> {
    const { data, error } = await supabase
      .from("time_sessions")
      .insert({
        user_id: userId,
        project_id: projectId,
        start_time: new Date().toISOString(),
        is_running: true
      })
      .select(SESSION_SELECT)
      .single();
    if (error) throw error;
    return normalizeSession(data);
  },

  async stopTimer(sessionId: string, notes?: string): Promise<TimeSession> {
    const { data, error } = await supabase
      .from("time_sessions")
      .update({ end_time: new Date().toISOString(), is_running: false, notes })
      .eq("id", sessionId)
      .select(SESSION_SELECT)
      .single();
    if (error) throw error;
    return normalizeSession(data);
  },

  async list(userId: string, filters: SessionFilters = {}): Promise<TimeSession[]> {
    let query = supabase
      .from("time_sessions")
      .select(SESSION_SELECT)
      .eq("user_id", userId)
      .order("start_time", { ascending: false });

    if (filters.projectId) query = query.eq("project_id", filters.projectId);
    if (filters.dateFrom) query = query.gte("start_time", filters.dateFrom);
    if (filters.dateTo) query = query.lte("start_time", filters.dateTo);
    if (filters.status === "running") query = query.eq("is_running", true);
    if (filters.status === "completed") query = query.eq("is_running", false);
    if (filters.search) query = query.ilike("notes", `%${filters.search}%`);

    const { data, error } = await query;
    if (error) throw error;
    let results = (data ?? []).map(normalizeSession);

    if (filters.tagId) {
      results = results.filter((s) => s.tags?.some((t) => t.id === filters.tagId));
    }
    return results;
  },

  async create(userId: string, input: TimeSessionInput): Promise<TimeSession> {
    const { data, error } = await supabase
      .from("time_sessions")
      .insert({
        user_id: userId,
        project_id: input.project_id,
        start_time: input.start_time,
        end_time: input.end_time ?? null,
        notes: input.notes ?? null
      })
      .select(SESSION_SELECT)
      .single();
    if (error) throw error;
    const session = normalizeSession(data);

    if (input.tag_ids?.length) {
      await sessionsService.setTags(session.id, input.tag_ids);
    }
    return session;
  },

  async update(id: string, input: Partial<TimeSessionInput>): Promise<TimeSession> {
    const { tag_ids, ...rest } = input;
    const { data, error } = await supabase
      .from("time_sessions")
      .update(rest)
      .eq("id", id)
      .select(SESSION_SELECT)
      .single();
    if (error) throw error;
    if (tag_ids) await sessionsService.setTags(id, tag_ids);
    return normalizeSession(data);
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from("time_sessions").delete().eq("id", id);
    if (error) throw error;
  },

  async setTags(sessionId: string, tagIds: string[]): Promise<void> {
    await supabase.from("session_tags").delete().eq("session_id", sessionId);
    if (tagIds.length === 0) return;
    const { error } = await supabase
      .from("session_tags")
      .insert(tagIds.map((tag_id) => ({ session_id: sessionId, tag_id })));
    if (error) throw error;
  }
};
