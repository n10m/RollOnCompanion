-- AlterTable
ALTER TABLE "CustomerProfile" ADD COLUMN     "matcherPreferences" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "SavedRoutine" ADD COLUMN     "reminderEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "reminderTime" TEXT;
