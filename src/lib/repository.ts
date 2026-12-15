import { Nation } from "./types";
import { INITIAL_NATIONS } from "./seed";

const STORAGE_KEY = "civitas_digital_nations_v1";

/**
 * Supabase-ready persistence interface.
 * Today backed by localStorage + seed data; swap in a SupabaseNationRepository
 * implementation against supabase/schema.sql without changing UI components.
 */
export interface NationRepository {
  loadNations(): Nation[];
  saveNations(nations: Nation[]): void;
  resetToSeed(): Nation[];
}

export class LocalNationRepository implements NationRepository {
  loadNations(): Nation[] {
    if (typeof window === "undefined") {
      return structuredClone(INITIAL_NATIONS);
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        this.saveNations(INITIAL_NATIONS);
        return structuredClone(INITIAL_NATIONS);
      }
      const parsed = JSON.parse(raw) as Nation[];
      if (!Array.isArray(parsed) || parsed.length === 0) {
        return structuredClone(INITIAL_NATIONS);
      }
      return parsed;
    } catch {
      return structuredClone(INITIAL_NATIONS);
    }
  }

  saveNations(nations: Nation[]): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nations));
    } catch {
      // Ignore quota errors in private browsing
    }
  }

  resetToSeed(): Nation[] {
    const fresh = structuredClone(INITIAL_NATIONS);
    this.saveNations(fresh);
    return fresh;
  }
}

export const nationRepository: NationRepository = new LocalNationRepository();

export function nowTimeLabel(): string {
  const d = new Date();
  return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false });
}

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}
