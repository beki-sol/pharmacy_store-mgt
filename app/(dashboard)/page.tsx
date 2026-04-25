import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { OverviewChart } from "@/components/charts/overview-chart";
import { getBaseUrl } from "@/lib/api-client";
import { headers } from "next/headers";        // <-- import headers

async function getDashboardData() {
  const baseUrl = getBaseUrl();

  // Await the promise
  const headersList = await headers();
  const cookie = headersList.get("cookie") || "";

  const res = await fetch(`${baseUrl}/api/dashboard`, {
    cache: "no-store",
    headers: cookie ? { Cookie: cookie } : {},
  });

  if (!res.ok) throw new Error("Failed to load dashboard");
  return res.json();
}
export default async function DashboardPage() {
  const stats = await getDashboardData();

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard Overview</h1>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Total Stores</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{stats.totalStores}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Active Drugs</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{stats.totalDrugs}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Categories</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{stats.totalCategories}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Suppliers</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{stats.totalSuppliers}</p></CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Pending Transfers</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{stats.pendingTransfers}</p></CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Low Stock Batches</CardTitle></CardHeader>
          <CardContent><p className="text-2xl font-bold">{stats.lowStockBatches}</p></CardContent>
        </Card>
      </div>
      <OverviewChart data={stats.monthlyTransfers} />
    </div>
  );
}