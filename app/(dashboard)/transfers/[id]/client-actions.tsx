"use client";

import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

async function handleResponse(res: Response, successMsg: string) {
  if (!res.ok) {
    let errorMsg = `Request failed with status ${res.status}`;
    try {
      const err = await res.json();
      errorMsg = err.error || errorMsg;
    } catch {
      // response was not JSON (e.g., empty, HTML)
    }
    throw new Error(errorMsg);
  }
  toast.success(successMsg);
}

export function CancelButton({ transferId }: { transferId: string }) {
  const router = useRouter();

  async function handleCancel() {
    try {
      const res = await fetch(`/api/transfers/${transferId}/cancel`, { method: "PATCH" });
      await handleResponse(res, "Transfer cancelled");
      router.refresh();
    } catch (error: any) {
      toast.error(error.message);
    }
  }

  return (
    <Button variant="destructive" onClick={handleCancel}>
      Cancel Transfer
    </Button>
  );
}

export function ApproveButton({ transferId }: { transferId: string }) {
  const router = useRouter();

  async function handleApprove() {
    try {
      const res = await fetch(`/api/transfers/${transferId}/approve`, { method: "PATCH" });
      await handleResponse(res, "Transfer approved and inventory updated");
      router.refresh();
    } catch (error: any) {
      toast.error(error.message);
    }
  }

  return <Button onClick={handleApprove}>Approve Transfer</Button>;
}