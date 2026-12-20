-- CreateEnum
CREATE TYPE "HouseholdCover" AS ENUM ('COZY', 'CITY', 'GARDEN');

-- CreateEnum
CREATE TYPE "ExpenseCategory" AS ENUM ('GROCERIES', 'UTILITIES', 'TRANSPORT', 'DINING', 'HOME', 'OTHER');

-- AlterTable
ALTER TABLE "Expense" ADD COLUMN     "category" "ExpenseCategory" NOT NULL DEFAULT 'OTHER';

-- AlterTable
ALTER TABLE "Household" ADD COLUMN     "cover" "HouseholdCover" NOT NULL DEFAULT 'COZY',
ADD COLUMN     "monthlyBudgetCents" INTEGER;
