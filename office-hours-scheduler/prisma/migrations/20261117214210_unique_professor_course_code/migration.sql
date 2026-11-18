/*
  Warnings:

  - A unique constraint covering the columns `[professorId,code]` on the table `Course` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Course_professorId_code_key" ON "Course"("professorId", "code");
