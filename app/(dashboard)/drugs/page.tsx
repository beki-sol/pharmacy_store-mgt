"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

// ── Types ──────────────────────────────────────────────────
interface Drug {
  id: string;
  name: string;
  genericName?: string;
  brand?: string;
  category?: { id: string; name: string };
  supplier?: { id: string; name: string };
  totalStock: number;
  expiredBatches: number;
  nearExpiryBatches: number;
  isActive: boolean;
}

interface PaginatedResult {
  drugs: Drug[];
  total: number;
  page: number;
  limit: number;
}

// ── Component ──────────────────────────────────────────────
export default function DrugsPage() {
  const router = useRouter();

  const [data, setData] = useState<PaginatedResult | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [supplierId, setSupplierId] = useState("");
  const [isActive, setIsActive] = useState<string>("all");
  const [expiredOnly, setExpiredOnly] = useState(false);
  const [categories, setCategories] = useState<{ id: string; name: string }[]>([]);
  const [suppliers, setSuppliers] = useState<{ id: string; name: string }[]>([]);

  const limit = 10;

  // Fetch drugs whenever filters change
  const fetchDrugs = useCallback(async () => {
    const params = new URLSearchParams();
    params.append("page", String(page));
    params.append("limit", String(limit));
    if (search) params.append("search", search);
    if (categoryId) params.append("categoryId", categoryId);
    if (supplierId) params.append("supplierId", supplierId);
    if (isActive === "true") params.append("isActive", "true");
    else if (isActive === "false") params.append("isActive", "false");
    if (expiredOnly) params.append("expiredOnly", "true");

    try {
      const res = await fetch(`/api/drugs?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch");
      const json = await res.json();
      setData(json);
    } catch (err) {
      toast.error("Could not load drugs");
    }
  }, [page, search, categoryId, supplierId, isActive, expiredOnly]);

  useEffect(() => {
    fetchDrugs();
  }, [fetchDrugs]);

  // Load filter options
  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then(setCategories)
      .catch(() => {});
    fetch("/api/suppliers")
      .then((res) => res.json())
      .then(setSuppliers)
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Drugs</h1>
        <Button onClick={() => router.push("/drugs/new")}>Add Drug</Button>
      </div>

      {/* Search & Filters */}
      <Card>
        <CardContent className="pt-4 flex flex-wrap gap-2">
          <Input
            placeholder="Search name, generic, brand..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-64"
          />
          <Select value={categoryId} onValueChange={setCategoryId}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={supplierId} onValueChange={setSupplierId}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="All suppliers" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {suppliers.map((s) => (
                <SelectItem key={s.id} value={s.id}>
                  {s.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={isActive} onValueChange={setIsActive}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="true">Active</SelectItem>
              <SelectItem value="false">Inactive</SelectItem>
            </SelectContent>
          </Select>
          <Button
            variant={expiredOnly ? "default" : "outline"}
            onClick={() => setExpiredOnly(!expiredOnly)}
          >
            Expired
          </Button>
        </CardContent>
      </Card>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Generic</TableHead>
              <TableHead>Brand</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Stock</TableHead>
              <TableHead>Expired</TableHead>
              <TableHead>Near Expiry</TableHead>
              <TableHead>Active</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.drugs.map((drug) => (
              <TableRow
                key={drug.id}
                className="cursor-pointer"
                onClick={() => router.push(`/drugs/${drug.id}`)}
              >
                <TableCell className="font-medium">{drug.name}</TableCell>
                <TableCell>{drug.genericName || "—"}</TableCell>
                <TableCell>{drug.brand || "—"}</TableCell>
                <TableCell>{drug.category?.name || "—"}</TableCell>
                <TableCell>{drug.totalStock}</TableCell>
                <TableCell>
                  {drug.expiredBatches > 0 ? (
                    <Badge variant="destructive">{drug.expiredBatches}</Badge>
                  ) : (
                    0
                  )}
                </TableCell>
                <TableCell>
                  {drug.nearExpiryBatches > 0 ? (
                    <Badge variant="secondary">{drug.nearExpiryBatches}</Badge>
                  ) : (
                    0
                  )}
                </TableCell>
                <TableCell>
                  <Badge variant={drug.isActive ? "default" : "outline"}>
                    {drug.isActive ? "Yes" : "No"}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
            {!data?.drugs?.length && (
              <TableRow>
                <TableCell colSpan={8} className="text-center">
                  No drugs found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {data && (
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span>
            Page {data.page} of {Math.ceil(data.total / limit)} (Total{" "}
            {data.total} drugs)
          </span>
          <Button
            variant="outline"
            disabled={page * limit >= data.total}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}