ALTER TABLE "ReminderLog" ADD COLUMN "dueAt" TIMESTAMP(3), ADD COLUMN "windowDays" INTEGER, ADD COLUMN "status" TEXT NOT NULL DEFAULT 'sent', ADD COLUMN "error" TEXT;
CREATE UNIQUE INDEX "ReminderLog_recurringItemId_dueAt_windowDays_key" ON "ReminderLog"("recurringItemId", "dueAt", "windowDays");
