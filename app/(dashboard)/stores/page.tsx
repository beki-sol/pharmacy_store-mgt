"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface Store {
  id: string;
  name: string;
  address?: string | null;
  _count: { batches: number; users: number };
}

export default function StoresPage() {
  const router = useRouter();
  const [stores, setStores] = useState<Store[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [openAdd, setOpenAdd] = useState(false);
  const [newStore, setNewStore] = useState({ name: "", address: "" });
  const [editingStore, setEditingStore] = useState<Store | null>(null);

  const limit = 10;

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append("page", String(page));
      params.append("limit", String(limit));
      if (search) params.append("search", search);
      const res = await fetch(`/api/stores?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch");
      const data = await res.json();
      setStores(data.stores);
      setTotal(data.total);
    } catch (err) {
      toast.error("Could not load stores");
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleAddStore = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/stores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newStore),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error);
      }
      toast.success("Store added");
      setOpenAdd(false);
      setNewStore({ name: "", address: "" });
      fetchStores();
    } catch (err: any) {
      toast.error(err.message || "Failed to add store");
    }
  };

  const handleEditStore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStore) return;
    try {
      const res = await fetch(`/api/stores/${editingStore.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editingStore.name,
          address: editingStore.address ?? "",
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error);
      }
      toast.success("Store updated");
      setEditingStore(null);
      fetchStores();
    } catch (err: any) {
      toast.error(err.message || "Failed to update store");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure?")) return;
    try {
      const res = await fetch(`/api/stores/${id}`, { method: "DELETE" });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error);
      }
      toast.success("Store deleted");
      fetchStores();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete store");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Stores</h1>
        <Dialog open={openAdd} onOpenChange={setOpenAdd}>
          <DialogTrigger asChild>
            <Button>Add Store</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>New Store</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAddStore} className="space-y-3">
              <div>
                <Label>Name *</Label>
                <Input
                  required
                  value={newStore.name}
                  onChange={(e) =>
                    setNewStore({ ...newStore, name: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Address</Label>
                <Input
                  value={newStore.address}
                  onChange={(e) =>
                    setNewStore({ ...newStore, address: e.target.value })
                  }
                />
              </div>
              <Button type="submit">Save</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex gap-2">
        <Input
          placeholder="Search stores..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Address</TableHead>
              <TableHead>Batches</TableHead>
              <TableHead>Users</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && (
              <TableRow>
                <TableCell colSpan={5} className="text-center">
                  Loading...
                </TableCell>
              </TableRow>
            )}
            {!loading &&
              stores.map((store) => (
                <TableRow key={store.id}>
                  <TableCell
                    className="font-medium cursor-pointer"
                    onClick={() => router.push(`/stores/${store.id}`)}
                  >
                    {store.name}
                  </TableCell>
                  <TableCell>{store.address || "-"}</TableCell>
                  <TableCell>{store._count.batches}</TableCell>
                  <TableCell>{store._count.users}</TableCell>
                  <TableCell className="space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setEditingStore({
                          ...store,
                          address: store.address ?? "", // convert null → empty string
                        })
                      }
                    >
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(store.id)}
                    >
                      Delete
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            {!loading && stores.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center">
                  No stores found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
        >
          Previous
        </Button>
        <span>
          Page {page} of {Math.ceil(total / limit)} (Total {total} stores)
        </span>
        <Button
          variant="outline"
          disabled={page * limit >= total}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </Button>
      </div>

      {/* Edit Dialog */}
      {editingStore && (
        <Dialog
          open={!!editingStore}
          onOpenChange={() => setEditingStore(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Store</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleEditStore} className="space-y-3">
              <div>
                <Label>Name *</Label>
                <Input
                  required
                  value={editingStore.name}
                  onChange={(e) =>
                    setEditingStore({ ...editingStore, name: e.target.value })
                  }
                />
              </div>
              <div>
                <Label>Address</Label>
                {/* ✅ Convert null to undefined for the input */}
                <Input
                  value={editingStore.address ?? undefined}
                  onChange={(e) =>
                    setEditingStore({
                      ...editingStore,
                      address: e.target.value,
                    })
                  }
                />
              </div>
              <Button type="submit">Update</Button>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}