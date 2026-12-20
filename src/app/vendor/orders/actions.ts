"use server";

import { refresh } from "next/cache";
import { changeOrderStatus, type NewStatus } from "@/lib/orders";
import { getCurrentVendor } from "@/lib/session";

export async function updateOrderStatus(orderId: number, status: NewStatus) {
  const vendor = await getCurrentVendor();
  await changeOrderStatus(orderId, vendor.id, status); // checks the owner and the current status
  refresh();
}
