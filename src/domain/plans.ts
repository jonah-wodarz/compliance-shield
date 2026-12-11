// The two subscription plans (D-5). Prices are deliberately not part of the prototype.

export type Plan = "basic" | "pro";

export interface PlanInfo {
  label: string;
  /** Maximum number of subcontractors; null means unlimited (B-6). */
  slotLimit: number | null;
  /** Pro sends requests and reminders by e-mail; Basic only creates links (B-7, B-8). */
  automaticEmails: boolean;
}

export const PLAN_INFO: Record<Plan, PlanInfo> = {
  basic: { label: "Basic", slotLimit: 10, automaticEmails: false },
  pro: { label: "Pro", slotLimit: null, automaticEmails: true },
};

export function canAddSubcontractor(plan: Plan, count: number): boolean {
  const limit = PLAN_INFO[plan].slotLimit;
  return limit === null || count < limit;
}
