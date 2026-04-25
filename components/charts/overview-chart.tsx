"use client";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import {Card, CardHeader,CardContent,CardTitle} from "@/components/ui/card"
interface Props {
  data: { createdAt: Date; _count: number }[];
}

export function OverviewChart({ data }: Props) {
  const chartData = data.map(d => ({
    month: new Date(d.createdAt).toLocaleString("default", { month: "short" }),
    transfers: d._count,
  }));
  return (
    <Card>
      <CardHeader><CardTitle>Monthly Transfers</CardTitle></CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="transfers" fill="#3b82f6" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}