// Tipos espelhando os DTOs reais da API .NET 8 (Fase 1).
// ATENÇÃO: os enums são serializados como NÚMEROS pelo System.Text.Json
// (sem JsonStringEnumConverter no Program.cs) — DealStage: 1=Lead,
// 2=Qualification, 3=Proposal, 4=Negotiation, 5=Won, 6=Lost;
// ActivityType: 1=Call, 2=Meeting, 3=Email, 4=Note, 5=Task.
// Os nomes de campo chegam em camelCase (padrão web do ASP.NET Core).

export type DealStageValue = 1 | 2 | 3 | 4 | 5 | 6;
export type ActivityTypeValue = 1 | 2 | 3 | 4 | 5;

export const DEAL_STAGE = {
  Lead: 1,
  Qualification: 2,
  Proposal: 3,
  Negotiation: 4,
  Won: 5,
  Lost: 6,
} as const satisfies Record<string, DealStageValue>;

export const ACTIVITY_TYPE = {
  Call: 1,
  Meeting: 2,
  Email: 3,
  Note: 4,
  Task: 5,
} as const satisfies Record<string, ActivityTypeValue>;

/** Ordem canônica do Kanban (Lead → Qualification → Proposal → Negotiation → Won → Lost). */
export const DEAL_STAGES_ORDER: DealStageValue[] = [1, 2, 3, 4, 5, 6];

/** Probabilidade padrão por estágio — espelha `DealService.DefaultProbability` no backend. */
export const DEFAULT_PROBABILITY: Record<DealStageValue, number> = {
  1: 10,
  2: 25,
  3: 50,
  4: 75,
  5: 100,
  6: 0,
};

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: string;
}

export interface AuthResponse {
  token: string;
  expiresAt: string;
  user: User;
}

export interface Company {
  id: string;
  name: string;
  segment: string | null;
  website: string | null;
  phone: string | null;
  createdAt: string;
}

export interface Contact {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  role: string | null;
  companyId: string | null;
  companyName: string | null;
  source: string | null;
  createdAt: string;
}

export interface Deal {
  id: string;
  title: string;
  value: number;
  stage: DealStageValue;
  probability: number;
  companyId: string | null;
  companyName: string | null;
  contactId: string | null;
  contactName: string | null;
  ownerId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Activity {
  id: string;
  type: ActivityTypeValue;
  subject: string;
  notes: string | null;
  dueDate: string | null;
  completed: boolean;
  dealId: string | null;
  dealTitle: string | null;
  contactId: string | null;
  contactName: string | null;
  createdAt: string;
}

export interface DealByStage {
  stage: DealStageValue;
  count: number;
  totalValue: number;
}

/** GET /api/Dashboard/summary (`DashboardSummaryDto`). */
export interface DashboardSummary {
  totalCompanies: number;
  totalContacts: number;
  totalDeals: number;
  openDeals: number;
  wonDeals: number;
  lostDeals: number;
  pipelineValue: number;
  wonValue: number;
  weightedPipelineValue: number;
  totalActivities: number;
  pendingActivities: number;
  overdueActivities: number;
  byStage: DealByStage[];
}

/** POST /api/Demo/seed (`DemoSeedResponse`). */
export interface DemoSeedResponse {
  createdCompanies: number;
  createdContacts: number;
  createdDeals: number;
  createdActivities: number;
  byStage: {
    lead: number;
    qualification: number;
    proposal: number;
    negotiation: number;
    won: number;
    lost: number;
  };
}

/** POST /api/Demo/clear (`DemoClearResponse`). */
export interface DemoClearResponse {
  clearedCompanies: number;
  clearedContacts: number;
  clearedDeals: number;
  clearedActivities: number;
}

export interface CreateCompanyPayload {
  name: string;
  segment?: string | null;
  website?: string | null;
  phone?: string | null;
}

export interface CreateContactPayload {
  name: string;
  email?: string | null;
  phone?: string | null;
  role?: string | null;
  companyId?: string | null;
  source?: string | null;
}

export interface CreateDealPayload {
  title: string;
  value?: number;
  stage?: DealStageValue;
  probability?: number;
  companyId?: string | null;
  contactId?: string | null;
}

export interface CreateActivityPayload {
  subject: string;
  type?: ActivityTypeValue;
  notes?: string | null;
  dueDate?: string | null;
  dealId?: string | null;
  contactId?: string | null;
}
