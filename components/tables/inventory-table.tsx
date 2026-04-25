"use client";

"use client";

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,        // <-- add this
  useReactTable,
  SortingState,
} from "@tanstack/react-table";
// ... component unchanged
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

type BatchData = {
  id: string;
  drug: { name: string; dosage: string; unit: string };
  batchNumber: string;
  quantity: number;
  remaining: number;
  expiryDate: string | Date;
  store: { name: string };
};

export function InventoryTable({ batches }: { batches: BatchData[] }) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const columns: ColumnDef<BatchData>[] = [
    { accessorKey: "drug.name", header: "Drug" },
    {
      accessorFn: (row) => `${row.drug.dosage} ${row.drug.unit}`,
      header: "Dosage",
    },
    { accessorKey: "batchNumber", header: "Batch #" },
    { accessorKey: "quantity", header: "Total Qty" },
    { accessorKey: "remaining", header: "Remaining" },
    {
      accessorKey: "expiryDate",
      header: "Expiry",
      cell: ({ row }) =>
        new Date(row.getValue("expiryDate")).toLocaleDateString(),
    },
    { accessorKey: "store.name", header: "Store" },
    {
      id: "status",
      cell: ({ row }) => {
        const remaining = row.original.remaining;
        if (remaining <= 10)
          return <Badge variant="destructive">Low</Badge>;
        if (remaining <= 30)
          return <Badge variant="secondary">Medium</Badge>;
        return <Badge variant="default">OK</Badge>;
      },
    },
  ];

  const table = useReactTable({
    data: batches,
    columns,
    getCoreRowModel: getCoreRowModel(),
    onSortingChange: setSorting,
    getSortedRowModel: getSortedRowModel(),
    state: { sorting },
  });

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => (
                <TableHead
                  key={header.id}
                  className="cursor-pointer select-none"
                  onClick={header.column.getToggleSortingHandler()}
                >
                  {flexRender(
                    header.column.columnDef.header,
                    header.getContext()
                  )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="text-center">
                No batches found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}