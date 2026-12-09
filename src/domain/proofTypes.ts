import type { ProofType } from "./types";

export interface ProofTypeInfo {
  label: string;
  document: string;
  law: string;
  issuer: string;
  /** Name of the (simulated) official verification step. */
  officialCheck: string | null;
  /** Typical validity used by the simulation, in days. */
  validityDays: number;
}

export const PROOF_INFO: Record<ProofType, ProofTypeInfo> = {
  taxExemption: {
    label: "Tax exemption",
    document: "Tax exemption certificate",
    law: "§ 48b EStG",
    issuer: "Tax office (Finanzamt)",
    officialCheck: "Verified with BZSt",
    validityDays: 3 * 365,
  },
  socialSecurity: {
    label: "Social security",
    document: "Social security clearance",
    law: "§ 28e SGB IV",
    issuer: "Health insurance fund",
    officialCheck: null,
    validityDays: 90,
  },
  accidentInsurance: {
    label: "BG BAU",
    document: "Accident insurance clearance",
    law: "§ 150 SGB VII",
    issuer: "BG BAU",
    officialCheck: null,
    validityDays: 180,
  },
  minimumWage: {
    label: "Minimum wage",
    document: "Minimum wage declaration",
    law: "§ 13 MiLoG",
    issuer: "Self-declaration",
    officialCheck: null,
    validityDays: 365,
  },
};
