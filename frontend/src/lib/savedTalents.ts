import { supabase } from './supabase';

export interface SavedTalentRecord {
  talent_id: string;
  talent_name: string;
  talent_role: string;
  talent_level: string;
  talent_location: string;
  talent_match?: number;
  talent_skills: string[];
  created_at: string;
}

const STORAGE_KEY = 'nisia_company_saved_talents_v1';

function readLocal(): SavedTalentRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as SavedTalentRecord[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocal(items: SavedTalentRecord[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignora erro de storage
  }
}

export async function listSavedTalents(): Promise<SavedTalentRecord[]> {
  const local = readLocal();
  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;
  if (!user) return local;

  const { data, error } = await supabase
    .from('company_saved_talents')
    .select(
      'talent_id, talent_name, talent_role, talent_level, talent_location, talent_match, talent_skills, created_at',
    )
    .eq('company_owner_id', user.id)
    .order('created_at', { ascending: false });

  if (error || !data) return local;

  const mapped: SavedTalentRecord[] = data.map((row) => ({
    talent_id: String(row.talent_id),
    talent_name: String(row.talent_name),
    talent_role: String(row.talent_role ?? ''),
    talent_level: String(row.talent_level ?? ''),
    talent_location: String(row.talent_location ?? ''),
    talent_match: typeof row.talent_match === 'number' ? row.talent_match : undefined,
    talent_skills: Array.isArray(row.talent_skills) ? row.talent_skills.map(String) : [],
    created_at: String(row.created_at),
  }));

  writeLocal(mapped);
  return mapped;
}

export async function toggleSavedTalent(
  talent: Omit<SavedTalentRecord, 'created_at'>,
): Promise<{ saved: boolean; items: SavedTalentRecord[] }> {
  const current = await listSavedTalents();
  const exists = current.some((item) => item.talent_id === talent.talent_id);

  const { data: auth } = await supabase.auth.getUser();
  const user = auth.user;

  if (exists) {
    const next = current.filter((item) => item.talent_id !== talent.talent_id);
    writeLocal(next);
    if (user) {
      await supabase
        .from('company_saved_talents')
        .delete()
        .eq('company_owner_id', user.id)
        .eq('talent_id', talent.talent_id);
    }
    return { saved: false, items: next };
  }

  const record: SavedTalentRecord = {
    ...talent,
    created_at: new Date().toISOString(),
  };
  const next = [record, ...current];
  writeLocal(next);

  if (user) {
    await supabase.from('company_saved_talents').upsert(
      {
        company_owner_id: user.id,
        talent_id: record.talent_id,
        talent_name: record.talent_name,
        talent_role: record.talent_role,
        talent_level: record.talent_level,
        talent_location: record.talent_location,
        talent_match: record.talent_match ?? null,
        talent_skills: record.talent_skills,
      },
      { onConflict: 'company_owner_id,talent_id' },
    );
  }

  return { saved: true, items: next };
}