"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

interface Category {
  id: string;
  name: string;
}

interface Supplier {
  id: string;
  name: string;
}

export default function NewDrugPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);

  const [form, setForm] = useState({
    name: "",
    genericName: "",
    brand: "",
    categoryId: "",
    dosage: "",
    unit: "",
    price: 0,
    costPrice: 0,
    minStockLevel: 10,
    maxStockLevel: 100,
    reorderPoint: 20,
    supplierId: "",
    barcode: "",
    description: "",
    sideEffects: "",
    storageCondition: "",
  });

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => res.json())
      .then(setCategories)
      .catch(() => toast.error("Failed to load categories"));
    fetch("/api/suppliers")
      .then((res) => res.json())
      .then(setSuppliers)
      .catch(() => toast.error("Failed to load suppliers"));
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await fetch("/api/drugs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          price: Number(form.price),
          costPrice: Number(form.costPrice),
          minStockLevel: Number(form.minStockLevel),
          maxStockLevel: Number(form.maxStockLevel),
          reorderPoint: Number(form.reorderPoint),
        }),
      });
      if (res.ok) {
        toast.success("Drug added");
        router.push("/drugs");
      } else {
        const err = await res.json();
        toast.error(err.error || "Failed to add drug");
      }
    } catch (error) {
      toast.error("Network error");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
      <h1 className="text-2xl font-bold">Add New Drug</h1>

      <Card>
        <CardHeader><CardTitle>Basic Information</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label>Name *</Label>
            <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Generic Name</Label>
              <Input value={form.genericName} onChange={(e) => setForm({ ...form, genericName: e.target.value })} />
            </div>
            <div>
              <Label>Brand</Label>
              <Input value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Category</Label>
              <Select value={form.categoryId} onValueChange={(v) => setForm({ ...form, categoryId: v })}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Supplier</Label>
              <Select value={form.supplierId} onValueChange={(v) => setForm({ ...form, supplierId: v })}>
                <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                <SelectContent>
                  {suppliers.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Dosage & Unit</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-3">
          <div>
            <Label>Dosage *</Label>
            <Input required value={form.dosage} onChange={(e) => setForm({ ...form, dosage: e.target.value })} />
          </div>
          <div>
            <Label>Unit *</Label>
            <Input required value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Pricing & Stock Levels</CardTitle></CardHeader>
        <CardContent className="grid grid-cols-2 gap-3">
          <div>
            <Label>Selling Price *</Label>
            <Input type="number" step="0.01" required value={form.price} onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) })} />
          </div>
          <div>
            <Label>Cost Price *</Label>
            <Input type="number" step="0.01" required value={form.costPrice} onChange={(e) => setForm({ ...form, costPrice: parseFloat(e.target.value) })} />
          </div>
          <div>
            <Label>Min Stock Level</Label>
            <Input type="number" value={form.minStockLevel} onChange={(e) => setForm({ ...form, minStockLevel: parseInt(e.target.value) })} />
          </div>
          <div>
            <Label>Max Stock Level</Label>
            <Input type="number" value={form.maxStockLevel} onChange={(e) => setForm({ ...form, maxStockLevel: parseInt(e.target.value) })} />
          </div>
          <div>
            <Label>Reorder Point</Label>
            <Input type="number" value={form.reorderPoint} onChange={(e) => setForm({ ...form, reorderPoint: parseInt(e.target.value) })} />
          </div>
          <div>
            <Label>Barcode</Label>
            <Input value={form.barcode} onChange={(e) => setForm({ ...form, barcode: e.target.value })} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle>Additional Info</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label>Description</Label>
            <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div>
            <Label>Side Effects</Label>
            <Textarea value={form.sideEffects} onChange={(e) => setForm({ ...form, sideEffects: e.target.value })} />
          </div>
          <div>
            <Label>Storage Condition</Label>
            <Input value={form.storageCondition} onChange={(e) => setForm({ ...form, storageCondition: e.target.value })} />
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
        <Button type="submit">Save Drug</Button>
      </div>
    </form>
  );
}