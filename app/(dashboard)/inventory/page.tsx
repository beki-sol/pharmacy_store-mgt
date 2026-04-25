import { auth } from "@/lib/auth";
import { InventoryTable } from "@/components/tables/inventory-table";
import { fetchServer } from "@/lib/fetch-server";

async function getBatches(storeId?: string) {
  const params = new URLSearchParams();
  if (storeId) params.append("storeId", storeId);
  // fetchServer automatically forwards the session cookie
  return fetchServer(`/api/batches?${params.toString()}`);
}

export default async function InventoryPage() {
  const session = await auth();
  const storeId =
    session?.user?.role === "SUPER_ADMIN"
      ? undefined
      : session?.user?.storeId || undefined;

  const batches = await getBatches(storeId);

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Inventory (Batches)</h1>
      <InventoryTable batches={batches} />
    </div>
  );
}