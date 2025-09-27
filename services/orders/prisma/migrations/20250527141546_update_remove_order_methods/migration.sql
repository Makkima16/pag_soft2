/*
  Warnings:

  - You are about to drop the column `estimated_delivery_time` on the `Order` table. All the data in the column will be lost.
  - You are about to drop the column `id_client` on the `Order` table. All the data in the column will be lost.
  - You are about to drop the column `origin_address` on the `Order` table. All the data in the column will be lost.
  - You are about to drop the column `route_info` on the `Order` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[code]` on the table `Order` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Order" DROP COLUMN "estimated_delivery_time",
DROP COLUMN "id_client",
DROP COLUMN "origin_address",
DROP COLUMN "route_info",
ADD COLUMN     "dealerId" TEXT,
ADD COLUMN     "estimatedDeliveryTime" TIMESTAMP(3),
ADD COLUMN     "originAddress" TEXT,
ADD COLUMN     "routeInfo" JSONB,
ALTER COLUMN "order_location" DROP NOT NULL,
ALTER COLUMN "code" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Order_code_key" ON "Order"("code");
