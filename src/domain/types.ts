/** Shared contracts isolate the inference engine from UI and curated content (ADR-001). */
export type Evidence = 'empirical' | 'framework' | 'logical' | 'illustrative';
export interface FictionalApp { id: string; kinds: string[]; }
export interface Rule { id: string; inputs: string[]; output: string; evidence: Evidence; sourceIds: string[]; }
export interface Ward { id: string; removes: string[]; effort: number; utilityLoss: number; }
export interface Scenario { appIds: string[]; commonRecipient: boolean; linkRecords: boolean; wardIds: string[]; }
export interface Support { ruleId: string; premiseIds: string[]; }
export interface Fact { id: string; kind: string; holder: string; subject: string; observed: boolean; appIds: string[]; supports: Support[]; }
export interface Simulation { facts: Fact[]; conclusions: Fact[]; activeRuleIds: string[]; }
export interface Recommendation { wardIds: string[]; remaining: number; effort: number; utilityLoss: number; }
