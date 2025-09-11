/*
  Warnings:

  - A unique constraint covering the columns `[adminId,docType]` on the table `KycDocument` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "KycDocument_adminId_docType_key" ON "public"."KycDocument"("adminId", "docType");
