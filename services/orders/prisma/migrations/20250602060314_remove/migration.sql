/*
  Warnings:

  - You are about to drop the column `destinationAddress` on the `Order` table. All the data in the column will be lost.
  - You are about to drop the column `distance` on the `Order` table. All the data in the column will be lost.
  - You are about to drop the column `estimatedDeliveryTime` on the `Order` table. All the data in the column will be lost.
  - You are about to drop the column `originAddress` on the `Order` table. All the data in the column will be lost.
  - You are about to drop the column `routeInfo` on the `Order` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Order" DROP COLUMN "destinationAddress",
DROP COLUMN "distance",
DROP COLUMN "estimatedDeliveryTime",
DROP COLUMN "originAddress",
DROP COLUMN "routeInfo";
