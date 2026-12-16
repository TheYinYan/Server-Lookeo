-- AlterTable
ALTER TABLE "Outfit" ADD COLUMN     "description" TEXT,
ADD COLUMN     "favorite" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "imageUrl" TEXT,
ADD COLUMN     "season" TEXT[],
ADD COLUMN     "style" TEXT[];
