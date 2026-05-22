-- AlterTable
ALTER TABLE "settings" ADD COLUMN     "module_adjustments" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "module_dashboard" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "module_pos" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "module_report_inventory" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "module_report_sales" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "module_stock_entries" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "module_suppliers" BOOLEAN NOT NULL DEFAULT true;
