-- 預留：與 Codex Study（student-app）學生帳號的連結欄位，尚未啟用
ALTER TABLE "StudentProfile" ADD COLUMN     "codexLinkedAt" TIMESTAMP(3),
ADD COLUMN     "codexStudentId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "StudentProfile_codexStudentId_key" ON "StudentProfile"("codexStudentId");
