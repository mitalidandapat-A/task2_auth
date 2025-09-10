export const KYC_REQUIREMENTS: Record<string, { field: string; label: string; types: string[]; maxSizeMB: number }[]> = {
  INDIVIDUAL_TUTOR: [
    {
      field: "govtId",
      label: "Government-issued Photo ID",
      types: ["pdf", "jpeg", "jpg", "png"],
      maxSizeMB: 5,
    },
    {
      field: "educationalCertificate",
      label: "Educational Qualification Certificates",
      types: ["pdf", "jpeg", "jpg", "png"],
      maxSizeMB: 5,
    },
    {
      field: "tutorPhoto",
      label: "Professional Photograph",
      types: ["jpeg", "jpg", "png"],
      maxSizeMB: 5,
    },
    {
      field: "addressProof",
      label: "Address Proof",
      types: ["pdf", "jpeg", "jpg", "png"],
      maxSizeMB: 5,
    },
  ],
  COACHING_CENTER: [
    {
      field: "gstCertificate",
      label: "GST Registration Certificate",
      types: ["pdf", "jpeg", "jpg", "png"],
      maxSizeMB: 5,
    },
    {
      field: "adminGovtId",
      label: "Admin Government-issued Photo ID",
      types: ["pdf", "jpeg", "jpg", "png"],
      maxSizeMB: 5,
    },
    {
      field: "adminPhoto",
      label: "Admin Photograph",
      types: ["jpeg", "jpg", "png"],
      maxSizeMB: 5,
    },
    {
      field: "establishmentProof",
      label: "Institute Establishment Proof",
      types: ["pdf", "jpeg", "jpg", "png"],
      maxSizeMB: 5,
    },
  ],
  EDUCATIONAL_INSTITUTE: [
    {
      field: "gstCertificate",
      label: "GST Registration Certificate",
      types: ["pdf", "jpeg", "jpg", "png"],
      maxSizeMB: 5,
    },
    {
      field: "adminGovtId",
      label: "Admin Government-issued Photo ID",
      types: ["pdf", "jpeg", "jpg", "png"],
      maxSizeMB: 5,
    },
    {
      field: "adminPhoto",
      label: "Admin Photograph",
      types: ["jpeg", "jpg", "png"],
      maxSizeMB: 5,
    },
    {
      field: "establishmentProof",
      label: "Institute Establishment Proof",
      types: ["pdf", "jpeg", "jpg", "png"],
      maxSizeMB: 5,
    },
  ],
};
