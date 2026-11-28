export interface VerificationOutcome {
    passed: boolean;
    injectionDetected: boolean;
    injectionEvidence: string | null;
    stage1Passed: boolean;
    missingKeywords: string[];
    summary: string;
    evidenceQuotes: string[];
}
export declare function scrapeLiveUrl(url: string): Promise<{
    markdown: string;
    html: string;
}>;
export declare function runStage1Guard(markdown: string, html: string, requiredKeywords: string[]): {
    injectionDetected: boolean;
    injectionEvidence: string;
    stage1Passed: boolean;
    missingKeywords: never[];
} | {
    injectionDetected: boolean;
    injectionEvidence: null;
    stage1Passed: boolean;
    missingKeywords: string[];
};
export declare function runStage2Agent(bountyTitle: string, bountyDescription: string, markdown: string): Promise<{
    passed: boolean;
    summary: string;
    evidenceQuotes: string[];
}>;
export declare function generateVoiceAudit(text: string): Promise<string | null>;
export declare function releaseSolanaTranche(workerWalletAddress: string, amountSol: number): Promise<string>;
//# sourceMappingURL=verifier.d.ts.map