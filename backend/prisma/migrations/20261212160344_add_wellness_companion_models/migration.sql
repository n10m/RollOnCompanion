-- AlterTable
ALTER TABLE "CustomerProfile" ADD COLUMN     "activityLevel" TEXT,
ADD COLUMN     "fragrancePreference" TEXT,
ADD COLUMN     "preferredProductType" TEXT,
ADD COLUMN     "routineTiming" TEXT,
ADD COLUMN     "skinSensitivity" TEXT;

-- AlterTable
ALTER TABLE "Product" ADD COLUMN     "features" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "fragranceProfile" TEXT NOT NULL DEFAULT 'Mild',
ADD COLUMN     "imageUrl" TEXT,
ADD COLUMN     "productType" TEXT NOT NULL DEFAULT 'Roll-On Deodorant',
ADD COLUMN     "usageRequirements" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "verifiedIngredients" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- CreateTable
CREATE TABLE "SavedRoutine" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "sessionToken" TEXT,
    "productId" TEXT,
    "title" TEXT NOT NULL,
    "routineTiming" TEXT NOT NULL DEFAULT 'morning',
    "preferencesSnapshot" JSONB NOT NULL,
    "steps" JSONB NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SavedRoutine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RoutineCompletion" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "sessionToken" TEXT,
    "routineId" TEXT NOT NULL,
    "completionDate" TIMESTAMP(3) NOT NULL,
    "completedStepIds" TEXT[],
    "totalSteps" INTEGER NOT NULL,
    "isFullyCompleted" BOOLEAN NOT NULL DEFAULT false,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "RoutineCompletion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SavedProduct" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "sessionToken" TEXT,
    "productId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SavedProduct_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SavedRoutine_userId_idx" ON "SavedRoutine"("userId");

-- CreateIndex
CREATE INDEX "SavedRoutine_sessionToken_idx" ON "SavedRoutine"("sessionToken");

-- CreateIndex
CREATE INDEX "RoutineCompletion_userId_completionDate_idx" ON "RoutineCompletion"("userId", "completionDate");

-- CreateIndex
CREATE INDEX "RoutineCompletion_sessionToken_completionDate_idx" ON "RoutineCompletion"("sessionToken", "completionDate");

-- CreateIndex
CREATE UNIQUE INDEX "RoutineCompletion_userId_routineId_completionDate_key" ON "RoutineCompletion"("userId", "routineId", "completionDate");

-- CreateIndex
CREATE UNIQUE INDEX "RoutineCompletion_sessionToken_routineId_completionDate_key" ON "RoutineCompletion"("sessionToken", "routineId", "completionDate");

-- CreateIndex
CREATE INDEX "SavedProduct_userId_idx" ON "SavedProduct"("userId");

-- CreateIndex
CREATE INDEX "SavedProduct_sessionToken_idx" ON "SavedProduct"("sessionToken");

-- CreateIndex
CREATE UNIQUE INDEX "SavedProduct_userId_productId_key" ON "SavedProduct"("userId", "productId");

-- CreateIndex
CREATE UNIQUE INDEX "SavedProduct_sessionToken_productId_key" ON "SavedProduct"("sessionToken", "productId");

-- AddForeignKey
ALTER TABLE "SavedRoutine" ADD CONSTRAINT "SavedRoutine_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedRoutine" ADD CONSTRAINT "SavedRoutine_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoutineCompletion" ADD CONSTRAINT "RoutineCompletion_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RoutineCompletion" ADD CONSTRAINT "RoutineCompletion_routineId_fkey" FOREIGN KEY ("routineId") REFERENCES "SavedRoutine"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedProduct" ADD CONSTRAINT "SavedProduct_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedProduct" ADD CONSTRAINT "SavedProduct_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;
