import { Admin, KycStatus } from "@prisma/client";

export function calculateProfileCompletion(admin: Admin): number {
  const fields = [
    admin.fullName,
    admin.phoneNumber,
    admin.instituteAddress,
    admin.city,
    admin.state,
    admin.postalCode
  ];
  const filled = fields.filter(Boolean).length;
  return Math.round((filled / fields.length) * 100);
}

export function getNextSteps(status: KycStatus): string {
  switch (status) {
    case "PENDING":
      return "Please complete your profile";
    case "APPROVED":
      return "All the KYC details are approved";
    case "REJECTED":
      return "For some reasons your KYC is rejected";
    default:
      return "Start Onboarding";
  }
}
