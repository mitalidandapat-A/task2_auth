import { KycStatus } from "@prisma/client";

export interface ProfileCompletion {
  percentage: number;   // % filled
  nextStep: string;     // Next call-to-action
  status: KycStatus;    // KYC status
}
