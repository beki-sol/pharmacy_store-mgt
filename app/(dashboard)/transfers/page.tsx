import { auth } from "@/lib/auth";
import { TransferTable } from "@/components/tables/transfer-table";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { fetchServer } from "@/lib/fetch-server";
import type { TransferStatus } from "@prisma/client";

export default async function TransfersPage({
  searchParams,
}: {
  searchParams?: Promise<{ storeId?: string; status?: TransferStatus }>;
}) {
  const session = await auth();
  const sp = await searchParams;                    // unwrap

  const userStoreId = session?.user?.storeId?? undefined;
  const storeId =
    sp?.storeId ||
    (session?.user?.role !== "SUPER_ADMIN" ? userStoreId : undefined);
  const status = sp?.status;

  const params = new URLSearchParams();
  if (storeId) params.append("storeId", storeId);
  if (status) params.append("status", status);

  const transfers = await fetchServer(`/api/transfers?${params.toString()}`);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Transfers</h1>
        <Link href="/transfers/new">
          <Button>New Transfer</Button>
        </Link>
      </div>
      <TransferTable transfers={transfers} />
    </div>
  );
}