import { auth } from "@/lib/auth";
import { fetchServer } from "@/lib/fetch-server";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { AddBatchDialog } from "./add-batch-dialog";

async function getDrug(id: string) {
  return fetchServer(`/api/drugs/${id}`);
}

export default async function DrugDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const drug = await getDrug(id);
  const session = await auth();
  const isAdminOrManager =
    session?.user?.role === "SUPER_ADMIN" ||
    session?.user?.role === "STORE_MANAGER";

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">{drug.name}</h1>
        <div className="flex gap-2">
          {isAdminOrManager && (
            <Link href={`/drugs/${id}/edit`}>
              <Button variant="outline">Edit</Button>
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Drug Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            <p><strong>Generic:</strong> {drug.genericName || "-"}</p>
            <p><strong>Brand:</strong> {drug.brand || "-"}</p>
            <p><strong>Category:</strong> {drug.category?.name || "-"}</p>
            <p><strong>Supplier:</strong> {drug.supplier?.name || "-"}</p>
            <p><strong>Dosage:</strong> {drug.dosage}</p>
            <p><strong>Unit:</strong> {drug.unit}</p>
            <p><strong>Price:</strong> {Number(drug.price).toFixed(2)}</p>
            <p><strong>Cost:</strong> {Number(drug.costPrice).toFixed(2)}</p>
            <Badge variant={drug.isActive ? "default" : "destructive"}>
              {drug.isActive ? "Active" : "Inactive"}
            </Badge>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Batches</CardTitle>
          </CardHeader>
          <CardContent>
            <table className="w-full">
              <thead>
                <tr>
                  <th>Batch #</th>
                  <th>Store</th>
                  <th>Qty</th>
                  <th>Expiry</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {drug.batches?.map((batch: any) => {
                  const expired = new Date(batch.expiryDate) < new Date();
                  const near =
                    !expired &&
                    new Date(batch.expiryDate) <
                      new Date(new Date().setMonth(new Date().getMonth() + 3));
                  return (
                    <tr key={batch.id}>
                      <td>{batch.batchNumber}</td>
                      <td>{batch.store?.name || "-"}</td>
                      <td>{batch.remaining}</td>
                      <td>{new Date(batch.expiryDate).toLocaleDateString()}</td>
                      <td>
                        {expired ? (
                          <Badge variant="destructive">Expired</Badge>
                        ) : near ? (
                          <Badge variant="secondary">Near Expiry</Badge>
                        ) : (
                          <Badge variant="default">OK</Badge>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {!drug.batches?.length && (
                  <tr>
                    <td colSpan={5} className="text-center">
                      No batches found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>

      {isAdminOrManager && <AddBatchDialog drugId={id} />}
    </div>
  );
}