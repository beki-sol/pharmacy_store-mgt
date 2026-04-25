"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

interface Store {
  id: string;
  name: string;
}

interface Batch {
  id: string;
  batchNumber: string;
  remaining: number;
  drug: {
    name: string;
  };
}

export default function NewTransferPage() {
  const router = useRouter();

  const [stores, setStores] = useState<Store[]>([]);
  const [fromStoreId, setFromStoreId] = useState("");
  const [toStoreId, setToStoreId] = useState("");
  const [availableBatches, setAvailableBatches] = useState<Batch[]>([]);
  const [items, setItems] = useState<{ batchId: string; quantity: number }[]>([]);
  const [notes, setNotes] = useState("");

  // Fetch ALL stores (increase limit to a high number)
  useEffect(() => {
    fetch("/api/stores?limit=1000")          // fetch enough to get all stores
      .then((res) => res.json())
      .then((data) => {
        // data is paginated: { stores: [...], total, page, limit }
        setStores(data.stores || []);        // extract the array
      })
      .catch(() => toast.error("Failed to load stores"));
  }, []);

  // Fetch batches whenever the source store changes
  useEffect(() => {
    if (!fromStoreId) {
      setAvailableBatches([]);
      return;
    }
    fetch(`/api/batches?storeId=${fromStoreId}`)
      .then((res) => res.json())
      .then((data) => setAvailableBatches(data))   // batches endpoint still returns an array
      .catch(() => toast.error("Failed to load batches"));
  }, [fromStoreId]);

  // Add an item (increase quantity if already present)
  function addItem(batchId: string, quantity: number) {
    setItems((prev) => {
      const existing = prev.find((i) => i.batchId === batchId);
      if (existing) {
        return prev.map((i) =>
          i.batchId === batchId ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [...prev, { batchId, quantity }];
    });
  }

  // Remove an item
  function removeItem(batchId: string) {
    setItems((prev) => prev.filter((i) => i.batchId !== batchId));
  }

  // Submit the transfer
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (!fromStoreId || !toStoreId) {
      toast.error("Please select both stores");
      return;
    }
    if (fromStoreId === toStoreId) {
      toast.error("Source and destination must be different");
      return;
    }
    if (items.length === 0) {
      toast.error("Add at least one item");
      return;
    }

    try {
      const res = await fetch("/api/transfers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fromStoreId,
          toStoreId,
          items,
          notes,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Transfer failed");
      }

      toast.success("Transfer initiated");
      router.push("/transfers");
    } catch (error: any) {
      toast.error(error.message);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold">New Transfer</h1>

      {/* Store selectors */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="fromStore">From Store</Label>
          <select
            id="fromStore"
            className="w-full border rounded-md p-2 text-sm"
            value={fromStoreId}
            onChange={(e) => {
              setFromStoreId(e.target.value);
              setItems([]); // clear items when source changes
            }}
            required
          >
            <option value="">Select store</option>
            {stores.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Label htmlFor="toStore">To Store</Label>
          <select
            id="toStore"
            className="w-full border rounded-md p-2 text-sm"
            value={toStoreId}
            onChange={(e) => setToStoreId(e.target.value)}
            required
          >
            <option value="">Select store</option>
            {stores
              .filter((s) => s.id !== fromStoreId)
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
          </select>
        </div>
      </div>

      {/* Batch selection */}
      <Card className="p-4">
        <h3 className="font-medium mb-3">Add Items</h3>
        {fromStoreId && availableBatches.length === 0 && (
          <p className="text-sm text-muted-foreground mb-2">
            No batches available in this store.
          </p>
        )}

        {availableBatches.map((batch) => (
          <div
            key={batch.id}
            className="flex items-center justify-between gap-2 py-2 border-b last:border-0"
          >
            <span className="flex-1 text-sm">
              {batch.drug.name} – Batch: {batch.batchNumber} ({batch.remaining}{" "}
              available)
            </span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                min="1"
                max={batch.remaining}
                className="w-20 border rounded px-2 py-1 text-sm"
                id={`qty-${batch.id}`}
                placeholder="Qty"
              />
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  const input = document.getElementById(
                    `qty-${batch.id}`
                  ) as HTMLInputElement;
                  const qty = Number(input?.value);
                  if (
                    !Number.isFinite(qty) ||
                    qty <= 0 ||
                    qty > batch.remaining
                  ) {
                    toast.error("Please enter a valid quantity");
                    return;
                  }
                  addItem(batch.id, qty);
                  input.value = "";
                }}
              >
                Add
              </Button>
            </div>
          </div>
        ))}
      </Card>

      {/* Selected items list */}
      {items.length > 0 && (
        <div className="space-y-1">
          <Label>Selected Items</Label>
          <ul className="list-disc pl-6 text-sm">
            {items.map((item) => {
              const batch = availableBatches.find((b) => b.id === item.batchId);
              return (
                <li key={item.batchId} className="flex items-center gap-2">
                  <span>
                    {batch?.drug.name} (Batch: {batch?.batchNumber}) –{" "}
                    {item.quantity} units
                  </span>
                  <button
                    type="button"
                    className="text-red-500 text-xs underline"
                    onClick={() => removeItem(item.batchId)}
                  >
                    Remove
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Notes */}
      <div>
        <Label htmlFor="notes">Notes</Label>
        <textarea
          id="notes"
          className="w-full border rounded-md p-2 text-sm"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </div>

      {/* Submit */}
      <div className="flex justify-end gap-2">
        <Button
          type="submit"
          disabled={!fromStoreId || !toStoreId || items.length === 0}
        >
          Initiate Transfer
        </Button>
      </div>
    </form>
  );
}