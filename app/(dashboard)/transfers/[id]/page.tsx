import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { CancelButton, ApproveButton } from "./client-actions";
import { auth } from "@/lib/auth";
import { fetchServer } from "@/lib/fetch-server";

// ── Types ──
interface TransferItem {
  id: string;
  batch: { drug: { name: string }; batchNumber: string };
  quantity: number;
}

interface Transfer {
  id: string;
  status: string;
  fromStore: { name: string };
  toStore: { name: string };
  items: TransferItem[];
  notes?: string | null;
  initiatedById: string;
  toStoreId: string;
}

async function getTransfer(id: string): Promise<Transfer> {
  return fetchServer(`/api/transfers/${id}`);
}

export default async function TransferDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params; // ✅ unwrap the promise
  const transfer = await getTransfer(id);
  const session = await auth();

  const canCancel =
    transfer.status === "PENDING" &&
    (session?.user?.id === transfer.initiatedById ||
      session?.user?.role === "SUPER_ADMIN");

  const canApprove =
    transfer.status === "PENDING" &&
    (session?.user?.role === "SUPER_ADMIN" ||
      (session?.user?.role === "STORE_MANAGER" &&
        (session.user as any).storeId === transfer.toStoreId));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          Transfer {transfer.id.slice(0, 8)}
        </h1>
        <Badge
          variant={transfer.status === "PENDING" ? "outline" : "default"}
        >
          {transfer.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>From Store</CardTitle>
          </CardHeader>
          <CardContent>{transfer.fromStore.name}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>To Store</CardTitle>
          </CardHeader>
          <CardContent>{transfer.toStore.name}</CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Items</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full table-auto">
            <thead>
              <tr>
                <th>Drug</th>
                <th>Batch</th>
                <th>Quantity</th>
              </tr>
            </thead>
            <tbody>
              {transfer.items.map((item) => (
                <tr key={item.id}>
                  <td>{item.batch.drug.name}</td>
                  <td>{item.batch.batchNumber}</td>
                  <td>{item.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>

      {transfer.notes && (
        <p className="text-sm text-muted-foreground">
          Notes: {transfer.notes}
        </p>
      )}

      <div className="flex gap-2">
        {canCancel && <CancelButton transferId={transfer.id} />}
        {canApprove && <ApproveButton transferId={transfer.id} />}
        <Link href={`/api/transfers/${transfer.id}/csv`}>
          <Button variant="outline">Download CSV</Button>
        </Link>
      </div>
    </div>
  );
}