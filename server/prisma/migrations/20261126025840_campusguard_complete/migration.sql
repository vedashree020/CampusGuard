-- CreateEnum
CREATE TYPE "ScheduleType" AS ENUM ('CLASS', 'LAB', 'EXAMINATION', 'PLACEMENT', 'EVENT', 'OTHER');

-- CreateEnum
CREATE TYPE "ScheduleStatus" AS ENUM ('SCHEDULED', 'CANCELLED', 'COMPLETED');

-- AlterEnum
ALTER TYPE "RecoveryStatus" ADD VALUE 'REJECTED';

-- CreateTable
CREATE TABLE "CampusSchedule" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "type" "ScheduleType" NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3) NOT NULL,
    "resourceId" TEXT,
    "facultyName" TEXT,
    "studentGroup" TEXT,
    "location" TEXT,
    "status" "ScheduleStatus" NOT NULL DEFAULT 'SCHEDULED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CampusSchedule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Simulation" (
    "id" TEXT NOT NULL,
    "incidentId" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "affectedCount" INTEGER NOT NULL DEFAULT 0,
    "healthScore" INTEGER NOT NULL DEFAULT 100,
    "result" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Simulation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "CampusSchedule_startTime_endTime_idx" ON "CampusSchedule"("startTime", "endTime");

-- CreateIndex
CREATE INDEX "CampusSchedule_resourceId_idx" ON "CampusSchedule"("resourceId");

-- CreateIndex
CREATE INDEX "CampusSchedule_facultyName_idx" ON "CampusSchedule"("facultyName");

-- CreateIndex
CREATE INDEX "CampusSchedule_studentGroup_idx" ON "CampusSchedule"("studentGroup");

-- CreateIndex
CREATE INDEX "Simulation_incidentId_idx" ON "Simulation"("incidentId");

-- CreateIndex
CREATE INDEX "Simulation_createdAt_idx" ON "Simulation"("createdAt");

-- CreateIndex
CREATE INDEX "Notification_incidentId_idx" ON "Notification"("incidentId");

-- CreateIndex
CREATE INDEX "RecoveryAction_incidentId_idx" ON "RecoveryAction"("incidentId");

-- CreateIndex
CREATE INDEX "RecoveryAction_status_idx" ON "RecoveryAction"("status");

-- AddForeignKey
ALTER TABLE "CampusSchedule" ADD CONSTRAINT "CampusSchedule_resourceId_fkey" FOREIGN KEY ("resourceId") REFERENCES "CampusResource"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Simulation" ADD CONSTRAINT "Simulation_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident"("id") ON DELETE CASCADE ON UPDATE CASCADE;
