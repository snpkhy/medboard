-- AlterTable
ALTER TABLE "doctor_profiles" ADD COLUMN     "available_from" DATE,
ADD COLUMN     "desired_salary_currency" TEXT,
ADD COLUMN     "desired_salary_max" INTEGER,
ADD COLUMN     "desired_salary_min" INTEGER,
ADD COLUMN     "desired_salary_period" "SalaryPeriod",
ADD COLUMN     "employment_preferences" "EmploymentType"[],
ADD COLUMN     "languages" TEXT[],
ADD COLUMN     "open_to_relocation" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "open_to_remote" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "shift_preferences" "Shift"[];
