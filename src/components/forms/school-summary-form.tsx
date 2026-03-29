"use client";

import { useTransition } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { saveSchoolSummary } from "@/actions/platform-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  schoolId: z.string().min(1),
  year: z.number().int(),
  summary: z.string().min(10),
  changesSummary: z.string().optional(),
  riskSummary: z.string().optional(),
  adviceSummary: z.string().optional(),
});

type SchoolSummaryFormProps = {
  schools: Array<{ id: string; schoolName: string }>;
};

export function SchoolSummaryForm({ schools }: SchoolSummaryFormProps) {
  const [pending, startTransition] = useTransition();
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      schoolId: schools[0]?.id ?? "",
      year: 2025,
      summary: "",
      changesSummary: "",
      riskSummary: "",
      adviceSummary: "",
    },
  });

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await saveSchoolSummary(values);
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    });
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>学校年度概览</CardTitle>
        <CardDescription>沉淀每所学校每年的摘要、变化、风险与报考建议。</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4" onSubmit={onSubmit}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="summary-school">学校</Label>
              <Select id="summary-school" {...form.register("schoolId")}>
                {schools.map((school) => (
                  <option key={school.id} value={school.id}>
                    {school.schoolName}
                  </option>
                ))}
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="summary-year">年份</Label>
              <Input id="summary-year" type="number" {...form.register("year", { valueAsNumber: true })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="summary">简版摘要</Label>
            <Textarea id="summary" {...form.register("summary")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="changesSummary">变化摘要</Label>
            <Textarea id="changesSummary" {...form.register("changesSummary")} />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="riskSummary">风险提示</Label>
              <Textarea id="riskSummary" {...form.register("riskSummary")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="adviceSummary">报考建议</Label>
              <Textarea id="adviceSummary" {...form.register("adviceSummary")} />
            </div>
          </div>
          <div className="flex justify-end">
            <Button disabled={pending}>{pending ? "保存中..." : "保存年度摘要"}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
