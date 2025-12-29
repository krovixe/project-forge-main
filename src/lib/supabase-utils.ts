import { supabase } from "@/integrations/supabase/client";
import { User, Session } from "@supabase/supabase-js";

export interface Profile {
  id: string;
  user_id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  name: string;
  description: string | null;
  type: 'roleplay' | 'faction' | 'company' | 'startup' | 'other';
  logo_url: string | null;
  owner_id: string;
  created_at: string;
  updated_at: string;
}

export interface Invitation {
  id: string;
  project_id: string;
  invited_by: string;
  invited_user_id: string;
  status: string;
  message: string | null;
  created_at: string;
  responded_at: string | null;
}

export interface Invoice {
  id: string;
  project_id: string;
  invoice_number: string;
  recipient_name: string;
  recipient_address: string | null;
  recipient_email: string | null;
  items: InvoiceItem[];
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total: number;
  notes: string | null;
  due_date: string | null;
  status: string;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unit_price: number;
  total: number;
}

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  
  if (error) {
    console.error('Error fetching profile:', error);
    return null;
  }
  
  return data;
}

export async function getProjects(profileId: string): Promise<Project[]> {
  // Get projects where user is owner or member
  const { data: ownedProjects, error: ownedError } = await supabase
    .from('projects')
    .select('*')
    .eq('owner_id', profileId);

  if (ownedError) {
    console.error('Error fetching owned projects:', ownedError);
    return [];
  }

  const { data: memberProjects, error: memberError } = await supabase
    .from('project_members')
    .select('project_id, projects(*)')
    .eq('profile_id', profileId);

  if (memberError) {
    console.error('Error fetching member projects:', memberError);
    return ownedProjects || [];
  }

  const memberProjectsData = memberProjects
    ?.map(m => m.projects)
    .filter((p): p is Project => p !== null) || [];

  const allProjects = [...(ownedProjects || []), ...memberProjectsData];
  
  // Remove duplicates
  const uniqueProjects = allProjects.filter(
    (project, index, self) => index === self.findIndex(p => p.id === project.id)
  );

  return uniqueProjects as Project[];
}

export async function getPendingInvitations(profileId: string): Promise<(Invitation & { projects: Project; inviter: Profile })[]> {
  const { data, error } = await supabase
    .from('invitations')
    .select(`
      *,
      projects(*),
      inviter:profiles!invitations_invited_by_fkey(*)
    `)
    .eq('invited_user_id', profileId)
    .eq('status', 'pending');

  if (error) {
    console.error('Error fetching invitations:', error);
    return [];
  }

  return data as any;
}

export async function searchUserByUsername(username: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .ilike('username', username)
    .maybeSingle();

  if (error) {
    console.error('Error searching user:', error);
    return null;
  }

  return data;
}
