import { supabase } from "@/lib/supabase";
import type { Project, ProjectInput } from "@/types";

export const projectsService = {
  async list(): Promise<Project[]> {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data as Project[];
  },

  async get(id: string): Promise<Project> {
    const { data, error } = await supabase.from("projects").select("*").eq("id", id).single();
    if (error) throw error;
    return data as Project;
  },

  async create(userId: string, input: ProjectInput): Promise<Project> {
    const { data, error } = await supabase
      .from("projects")
      .insert({ ...input, user_id: userId })
      .select("*")
      .single();
    if (error) throw error;
    return data as Project;
  },

  async update(id: string, input: Partial<ProjectInput>): Promise<Project> {
    const { data, error } = await supabase
      .from("projects")
      .update(input)
      .eq("id", id)
      .select("*")
      .single();
    if (error) throw error;
    return data as Project;
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from("projects").delete().eq("id", id);
    if (error) throw error;
  }
};
