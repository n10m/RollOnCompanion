-- CreateEnum
CREATE TYPE "OutcomeStatus" AS ENUM ('IMPROVED', 'PARTIALLY_IMPROVED', 'NO_CHANGE', 'WORSENED');

-- CreateTable
CREATE TABLE "CareGuidePlan" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "sessionToken" TEXT,
    "productId" TEXT,
    "selectedConcerns" TEXT[],
    "skinContext" TEXT,
    "routineTiming" TEXT,
    "guidePayload" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CareGuidePlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TroubleshootingSession" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "sessionToken" TEXT,
    "productId" TEXT,
    "issueKey" TEXT NOT NULL,
    "answers" JSONB NOT NULL,
    "contributingFactors" JSONB NOT NULL,
    "actionPlan" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TroubleshootingSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SuitabilityCheck" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "sessionToken" TEXT,
    "productId" TEXT,
    "selectedRequirements" TEXT[],
    "resultPayload" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SuitabilityCheck_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExperienceImprovement" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "sessionToken" TEXT,
    "productId" TEXT,
    "troubleshootingSessionId" TEXT,
    "problemExperienced" TEXT NOT NULL,
    "solutionFollowed" TEXT NOT NULL,
    "outcome" "OutcomeStatus" NOT NULL,
    "observations" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ExperienceImprovement_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CareGuidePlan_userId_idx" ON "CareGuidePlan"("userId");

-- CreateIndex
CREATE INDEX "CareGuidePlan_sessionToken_idx" ON "CareGuidePlan"("sessionToken");

-- CreateIndex
CREATE INDEX "TroubleshootingSession_userId_idx" ON "TroubleshootingSession"("userId");

-- CreateIndex
CREATE INDEX "TroubleshootingSession_sessionToken_idx" ON "TroubleshootingSession"("sessionToken");

-- CreateIndex
CREATE INDEX "TroubleshootingSession_issueKey_idx" ON "TroubleshootingSession"("issueKey");

-- CreateIndex
CREATE INDEX "SuitabilityCheck_userId_idx" ON "SuitabilityCheck"("userId");

-- CreateIndex
CREATE INDEX "SuitabilityCheck_sessionToken_idx" ON "SuitabilityCheck"("sessionToken");

-- CreateIndex
CREATE INDEX "ExperienceImprovement_userId_createdAt_idx" ON "ExperienceImprovement"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "ExperienceImprovement_sessionToken_createdAt_idx" ON "ExperienceImprovement"("sessionToken", "createdAt");

-- AddForeignKey
ALTER TABLE "CareGuidePlan" ADD CONSTRAINT "CareGuidePlan_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CareGuidePlan" ADD CONSTRAINT "CareGuidePlan_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TroubleshootingSession" ADD CONSTRAINT "TroubleshootingSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TroubleshootingSession" ADD CONSTRAINT "TroubleshootingSession_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuitabilityCheck" ADD CONSTRAINT "SuitabilityCheck_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SuitabilityCheck" ADD CONSTRAINT "SuitabilityCheck_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExperienceImprovement" ADD CONSTRAINT "ExperienceImprovement_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExperienceImprovement" ADD CONSTRAINT "ExperienceImprovement_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExperienceImprovement" ADD CONSTRAINT "ExperienceImprovement_troubleshootingSessionId_fkey" FOREIGN KEY ("troubleshootingSessionId") REFERENCES "TroubleshootingSession"("id") ON DELETE SET NULL ON UPDATE CASCADE;
