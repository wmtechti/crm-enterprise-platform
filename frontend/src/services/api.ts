import axios from 'axios';
import type {
  Activity,
  AuthResponse,
  Company,
  Contact,
  CreateActivityPayload,
  CreateCompanyPayload,
  CreateContactPayload,
  CreateDealPayload,
  DashboardSummary,
  Deal,
  DealStageValue,
  DemoClearResponse,
  DemoSeedResponse,
  User,
} from '../types/api';

/**
 * Base da API. Vazio = same-origin (proxy Vite em dev / nginx em produção,
 * com `location /api/` + `/swagger/` + `/health` apontando para o backend).
 * Defina `VITE_API_BASE_URL` apenas para apontar direto (ex.: `http://localhost:5000`).
 */
export const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? '';

const TOKEN_KEY = 'crm_token';

export const tokenStore = {
  get(): string | null {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token: string) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // localStorage indisponível: a sessão vale só em memória.
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      // idem
    }
  },
};

const api = axios.create({ baseURL: API_BASE, timeout: 15000 });

api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

/** Extrai uma mensagem legível de qualquer erro de chamada à API. */
export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'Não foi possível conectar à API. Verifique se o backend está no ar e tente novamente.';
    }
    const data = error.response.data as { message?: string; title?: string } | undefined;
    return data?.message ?? data?.title ?? fallback;
  }
  return fallback;
}

export async function checkHealth(signal?: AbortSignal): Promise<boolean> {
  try {
    const { status } = await axios.get(`${API_BASE}/health`, { timeout: 4000, signal });
    return status >= 200 && status < 300;
  } catch {
    return false;
  }
}

// ---------- Auth ----------

export async function login(email: string, password: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/api/Auth/login', { email, password });
  return data;
}

export async function register(fullName: string, email: string, password: string): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/api/Auth/register', { email, password, fullName });
  return data;
}

export async function fetchCurrentUser(): Promise<User> {
  const { data } = await api.get<User>('/api/Auth/me');
  return data;
}

// ---------- Dashboard ----------

export async function fetchDashboardSummary(): Promise<DashboardSummary> {
  const { data } = await api.get<DashboardSummary>('/api/Dashboard/summary');
  return data;
}

// ---------- Demo ----------

export async function seedDemo(): Promise<DemoSeedResponse> {
  const { data } = await api.post<DemoSeedResponse>('/api/Demo/seed');
  return data;
}

export async function clearDemo(): Promise<DemoClearResponse> {
  const { data } = await api.post<DemoClearResponse>('/api/Demo/clear');
  return data;
}

// ---------- Companies ----------

export async function fetchCompanies(search?: string): Promise<Company[]> {
  const { data } = await api.get<Company[]>('/api/Companies', {
    params: search?.trim() ? { search: search.trim() } : undefined,
  });
  return data;
}

export async function createCompany(payload: CreateCompanyPayload): Promise<Company> {
  const { data } = await api.post<Company>('/api/Companies', payload);
  return data;
}

export async function deleteCompany(id: string): Promise<void> {
  await api.delete(`/api/Companies/${id}`);
}

// ---------- Contacts ----------

export async function fetchContacts(search?: string): Promise<Contact[]> {
  const { data } = await api.get<Contact[]>('/api/Contacts', {
    params: search?.trim() ? { search: search.trim() } : undefined,
  });
  return data;
}

export async function createContact(payload: CreateContactPayload): Promise<Contact> {
  const { data } = await api.post<Contact>('/api/Contacts', payload);
  return data;
}

export async function deleteContact(id: string): Promise<void> {
  await api.delete(`/api/Contacts/${id}`);
}

// ---------- Deals ----------

export async function fetchDeals(search?: string): Promise<Deal[]> {
  const { data } = await api.get<Deal[]>('/api/Deals', {
    params: search?.trim() ? { search: search.trim() } : undefined,
  });
  return data;
}

export async function createDeal(payload: CreateDealPayload): Promise<Deal> {
  const { data } = await api.post<Deal>('/api/Deals', payload);
  return data;
}

export async function updateDealStage(id: string, stage: DealStageValue): Promise<Deal> {
  const { data } = await api.patch<Deal>(`/api/Deals/${id}/stage`, { stage });
  return data;
}

export async function deleteDeal(id: string): Promise<void> {
  await api.delete(`/api/Deals/${id}`);
}

// ---------- Activities ----------

export async function fetchActivities(completed?: boolean): Promise<Activity[]> {
  const { data } = await api.get<Activity[]>('/api/Activities', {
    params: completed === undefined ? undefined : { completed },
  });
  return data;
}

export async function createActivity(payload: CreateActivityPayload): Promise<Activity> {
  const { data } = await api.post<Activity>('/api/Activities', payload);
  return data;
}

export async function toggleActivity(id: string): Promise<Activity> {
  const { data } = await api.patch<Activity>(`/api/Activities/${id}/toggle`);
  return data;
}

export async function deleteActivity(id: string): Promise<void> {
  await api.delete(`/api/Activities/${id}`);
}
