import type { Metadata } from "next";
import { OptionsView } from "@/components/admin/menu/options-view";
import { adminService } from "@/features/admin/services/admin-service";

export const metadata: Metadata = { title: "Grupos e opções" };

export default async function AdminOptionsPage() {
  const [groups, units] = await Promise.all([adminService.getOptionGroups(), adminService.getUnits()]);
  return <OptionsView initialGroups={groups} units={units} />;
}
