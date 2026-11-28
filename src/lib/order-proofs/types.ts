/** Shared by the browser and the server: no Node imports here. */
export const PROOF_MAX_BYTES = 8 * 1024 * 1024;
export const PROOF_STATUSES = ["received", "checked", "rejected"] as const;
export type ProofStatus = (typeof PROOF_STATUSES)[number];
export interface ProofInfo { id: number; orderRef: string; fileName: string; mime: string; size: number; status: ProofStatus; note: string; createdAt: number }
