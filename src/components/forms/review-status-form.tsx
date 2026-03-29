"use client";

import { useTransition } from "react";
import { toast } from "sonner";

import { updateReviewStatus } from "@/actions/platform-actions";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";

type ReviewStatusFormProps = {
  moduleType: string;
  recordId: string;
};

export function ReviewStatusForm({ moduleType, recordId }: ReviewStatusFormProps) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-2">
      <Select
        defaultValue="PENDING"
        onChange={(event) => {
          const reviewStatus = event.currentTarget.value as "PENDING" | "APPROVED" | "RETURNED";
          startTransition(async () => {
            const result = await updateReviewStatus({
              moduleType,
              recordId,
              reviewStatus,
              reviewNote: reviewStatus === "RETURNED" ? "请补充来源或核对字段后重新提交。" : "状态已更新。",
            });
            if (result.success) {
              toast.success(result.message);
            } else {
              toast.error(result.message);
            }
          });
        }}
      >
        <option value="PENDING">待审核</option>
        <option value="APPROVED">通过</option>
        <option value="RETURNED">退回</option>
      </Select>
      <Button variant="secondary" disabled={pending}>
        {pending ? "处理中..." : "快速审核"}
      </Button>
    </div>
  );
}
