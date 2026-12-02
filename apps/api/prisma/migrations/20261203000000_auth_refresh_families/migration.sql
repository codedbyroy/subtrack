ALTER TABLE "RefreshToken" ADD COLUMN "familyId" TEXT, ADD COLUMN "revokedAt" TIMESTAMP(3);
UPDATE "RefreshToken" SET "familyId" = "id", "revokedAt" = CURRENT_TIMESTAMP;
ALTER TABLE "RefreshToken" ALTER COLUMN "familyId" SET NOT NULL;
CREATE INDEX "RefreshToken_familyId_idx" ON "RefreshToken"("familyId");
