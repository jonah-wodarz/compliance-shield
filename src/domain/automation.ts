// Pro automation (B-8, B-10, B-11): the nightly check that e-mails subcontractors and, if opted in, the owner.
import { newId } from "./actions";
import { addDays, DAY, daysBetween, toIsoDate } from "./dates";
import { ownerAlertEmail, reminderEmail, type DocumentNotice, type OwnerNotice } from "./emails";
import { PROOF_INFO } from "./proofTypes";
import { proofStatus, REMINDER_DAYS, runningChecks } from "./rules";
import { PROOF_TYPES, type ActivityEntry, type AppState, type Email, type EmailTopic, type Proof, type Subcontractor, type UploadRequest } from "./types";

/** While a document is missing or expired, the subcontractor is reminded again after this many days. */
export const OVERDUE_REPEAT_DAYS = 7;
/** The owner's opt-in warning covers documents lapsing within this many days (placeholder value). */
export const OWNER_ALERT_DAYS = 7;

/**
 * The reminder stage (60, 30 or 14 days before expiry) a valid proof has reached today, or null.
 * Stages dated before the proof was checked are skipped: a proof uploaded with 20 days left gets only the 14-day reminder.
 */
export function reminderStage(proof: Proof, today: string): number | null {
  const daysLeft = daysBetween(today, proof.validUntil);
  if (daysLeft < 0) return null;
  const checkedOn = toIsoDate(proof.checkedAt);
  const reached = REMINDER_DAYS.filter((s) => daysLeft <= s && daysBetween(checkedOn, addDays(proof.validUntil, -s)) >= 0);
  return reached.length > 0 ? Math.min(...reached) : null;
}

function sameTopic(a: EmailTopic, b: EmailTopic): boolean {
  return a.subcontractorId === b.subcontractorId && a.proofType === b.proofType && a.kind === b.kind && a.stage === b.stage;
}

function sentSince(state: AppState, topic: EmailTopic, since: number): boolean {
  return state.emails.some((e) => e.at >= since && e.topics?.some((t) => sameTopic(t, topic)));
}

export interface DueReminder {
  sub: Subcontractor;
  notices: DocumentNotice[];
  topics: EmailTopic[];
}

/** Reminder e-mails the nightly check would send to subcontractors at `now`, one per subcontractor. */
export function dueReminders(state: AppState, now: number): DueReminder[] {
  const today = toIsoDate(now);
  const result: DueReminder[] = [];
  for (const sub of state.subcontractors) {
    const checking = runningChecks(state, sub.id, now);
    const due: DueReminder = { sub, notices: [], topics: [] };
    for (const type of PROOF_TYPES) {
      if (checking.has(type)) continue;
      const proof = sub.proofs[type];
      const status = proofStatus(proof, today);
      if (status === "missing" || status === "expired") {
        const topic: EmailTopic = { subcontractorId: sub.id, proofType: type, kind: "overdue" };
        if (!sentSince(state, topic, now - OVERDUE_REPEAT_DAYS * DAY + 1)) {
          due.notices.push({ type, status, validUntil: proof?.validUntil });
          due.topics.push(topic);
        }
      } else if (proof) {
        const stage = reminderStage(proof, today);
        const topic: EmailTopic = { subcontractorId: sub.id, proofType: type, kind: "expiring", stage: stage ?? undefined };
        // A newer proof (later checkedAt) starts its own reminder cycle.
        if (stage !== null && !sentSince(state, topic, proof.checkedAt)) {
          due.notices.push({ type, status: "expiring", validUntil: proof.validUntil, daysLeft: daysBetween(today, proof.validUntil) });
          due.topics.push(topic);
        }
      }
    }
    if (due.notices.length > 0) result.push(due);
  }
  return result;
}

/** Documents the owner's opt-in warning lists: overdue, or lapsing within OWNER_ALERT_DAYS. */
export function ownerNotices(state: AppState, now: number): OwnerNotice[] {
  const today = toIsoDate(now);
  const result: OwnerNotice[] = [];
  for (const sub of state.subcontractors) {
    const checking = runningChecks(state, sub.id, now);
    for (const type of PROOF_TYPES) {
      if (checking.has(type)) continue;
      const proof = sub.proofs[type];
      const status = proofStatus(proof, today);
      const daysLeft = proof ? daysBetween(today, proof.validUntil) : 0;
      if (status === "missing" || status === "expired") {
        result.push({ subName: sub.name, type, status, validUntil: proof?.validUntil });
      } else if (proof && daysLeft <= OWNER_ALERT_DAYS) {
        result.push({ subName: sub.name, type, status: "expiring", validUntil: proof.validUntil, daysLeft });
      }
    }
  }
  return result;
}

/** Runs the nightly check now (B-11). Returns the new state and the e-mails sent. */
export function runNightlyCheck(state: AppState, now: number): { state: AppState; sent: Email[] } {
  const sent: Email[] = [];
  const requests: UploadRequest[] = [];
  const activity: ActivityEntry[] = [];

  for (const due of dueReminders(state, now)) {
    const token = newId("u");
    requests.push({ token, subcontractorId: due.sub.id, proofTypes: due.notices.map((n) => n.type), channel: "email", createdAt: now });
    const text = reminderEmail(state.company, due.sub, due.notices);
    sent.push({ id: newId("e"), at: now, to: "subcontractor", subcontractorId: due.sub.id, ...text, token, automatic: true, topics: due.topics });
    activity.push({
      id: newId("a"),
      at: now,
      kind: "email",
      subcontractorId: due.sub.id,
      text: `Automatic reminder e-mailed to ${due.sub.name}: ${due.notices.map((n) => `${PROOF_INFO[n.type].label} (${n.status})`).join(", ")}`,
    });
  }

  const today = toIsoDate(now);
  const warnedToday = state.emails.some((e) => e.to === "owner" && e.automatic && toIsoDate(e.at) === today);
  const notices = state.settings.ownerAlerts && !warnedToday ? ownerNotices(state, now) : [];
  if (notices.length > 0) {
    sent.push({ id: newId("e"), at: now, to: "owner", ...ownerAlertEmail(state.company, notices), automatic: true });
    activity.push({ id: newId("a"), at: now, kind: "email", text: `Warning e-mail sent to you: ${notices.length === 1 ? "1 document needs" : `${notices.length} documents need`} attention` });
  }

  if (sent.length === 0) return { state, sent };
  return {
    sent,
    state: {
      ...state,
      emails: [...state.emails, ...sent],
      requests: [...state.requests, ...requests],
      activity: [...state.activity, ...activity],
    },
  };
}
