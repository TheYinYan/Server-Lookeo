/*
  Warnings:

  - Added the required column `category` to the `Item` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Item" ADD COLUMN "category" TEXT;

UPDATE "Item" SET "category" = 'Parte superior' WHERE "category" IS NULL;

ALTER TABLE "Item" ALTER COLUMN "category" SET NOT NULL;
