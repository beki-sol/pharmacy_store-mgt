"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface Store {
  id: string;
  name: string;
}

export function AddBatchDialog({ drugId }: { drugId: string }) {
  const [open, setOpen] = useState(false);
  const [stores, setStores] = useState<Store[]>([]);
  const [form, setForm] = useState({
    batchNumber: "",
    quantity: 0,
    expiryDate: "",
    costPrice: 0,
    storeId: "",
  });
  const router = useRouter();

  // Fetch all stores (increase limit to get all)
  useEffect(() => {
    fetch("/api/stores?limit=1000")
      .then((res) => res.json())
      .then((data) => {
        // The API returns a paginated object: { stores: [...], total, page, limit }
        setStores(data.stores || []);
      })
      .catch(() => toast.error("Failed to load stores"));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/batches", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          drugId,
          batchNumber: form.batchNumber,
          quantity: Number(form.quantity),
          expiryDate: new Date(form.expiryDate).toISOString(),
          costPrice: Number(form.costPrice),
          storeId: form.storeId,
        }),
      });

      if (res.ok) {
        toast.success("Batch added successfully");
        setOpen(false);
        router.refresh(); // refresh the current page to show the new batch
      } else {
        const err = await res.json();
        toast.error(err.error || "Failed to add batch");
      }
    } catch (error) {
      toast.error("Network error");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>Add Batch</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Batch</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <Label>Batch Number *</Label>
            <Input
              required
              value={form.batchNumber}
              onChange={(e) =>
                setForm({ ...form, batchNumber: e.target.value })
              }
            />
          </div>
          <div>
            <Label>Quantity *</Label>
            <Input
              type="number"
              min="1"
              required
              value={form.quantity}
              onChange={(e) =>
                setForm({ ...form, quantity: Number(e.target.value) })
              }
            />
          </div>
          <div>
            <Label>Cost Price *</Label>
            <Input
              type="number"
              step="0.01"
              min="0"
              required
              value={form.costPrice}
              onChange={(e) =>
                setForm({ ...form, costPrice: Number(e.target.value) })
              }
            />
          </div>
          <div>
            <Label>Expiry Date *</Label>
            <Input
              type="date"
              required
              value={form.expiryDate}
              onChange={(e) =>
                setForm({ ...form, expiryDate: e.target.value })
              }
            />
          </div>
          <div>
            <Label>Store *</Label>
            <Select
              value={form.storeId}
              onValueChange={(v) => setForm({ ...form, storeId: v })}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Select store" />
              </SelectTrigger>
              <SelectContent>
                {stores.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="w-full">
            Save Batch
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}