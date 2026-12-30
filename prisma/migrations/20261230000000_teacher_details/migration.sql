-- 老師資料新增：高中、大學、學測成績、電話、通訊地址、照片
ALTER TABLE "TeacherProfile" ADD COLUMN "highSchool" TEXT NOT NULL DEFAULT '',
ADD COLUMN "university" TEXT NOT NULL DEFAULT '',
ADD COLUMN "gsatScore" TEXT NOT NULL DEFAULT '',
ADD COLUMN "phone" TEXT NOT NULL DEFAULT '',
ADD COLUMN "address" TEXT NOT NULL DEFAULT '',
ADD COLUMN "photoUpdatedAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "TeacherPhoto" (
    "userId" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "mimeType" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TeacherPhoto_pkey" PRIMARY KEY ("userId")
);

-- AddForeignKey
ALTER TABLE "TeacherPhoto" ADD CONSTRAINT "TeacherPhoto_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
