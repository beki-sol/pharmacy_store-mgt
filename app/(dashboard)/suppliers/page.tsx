import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { SuppliersTable } from "@/components/tables/suppliers-table";
import { AddSupplierDialog } from "./add-supplier-dialog";
import { getBaseUrl } from "@/lib/api-client";

async function getSuppliers() {
  const baseUrl = getBaseUrl();
  const res = await fetch(`${baseUrl}/api/suppliers`, { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load suppliers");
  return res.json();
}

export default async function SuppliersPage() {
  const session = await auth();
  if (session?.user?.role !== "SUPER_ADMIN") redirect("/dashboard");
  const suppliers = await getSuppliers();

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Suppliers</h1>
        <AddSupplierDialog />
      </div>
      <SuppliersTable suppliers={suppliers} />
    </div>
  );
}