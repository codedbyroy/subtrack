ALTER TABLE "RecurringItem"
  ADD COLUMN "category" TEXT NOT NULL DEFAULT 'Other',
  ADD COLUMN "splitCount" INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN "lastUsedAt" TIMESTAMP(3),
  ADD CONSTRAINT "RecurringItem_splitCount_check" CHECK ("splitCount" >= 1);
