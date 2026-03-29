"use client";

import { useTransition } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { cloneSchoolYear } from "@/actions/platform-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

const schema = z.object({
  schoolId: z.string().min(1),
  fromYear: z.number().int(),
  targetYear: z.number().int(),
});

type CloneYearFormProps = {
  schools: Array<{ id: string; schoolName: string }>;
};

export function CloneYearForm({ schools }: CloneYearFormProps) {
  const [pending, startTransition] = useTransition();
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      schoolId: schools[0]?.id ?? "",
      fromYear: 2025,
      targetYear: 2026,
    },
  });

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await cloneSchoolYear(values);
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
        <CardTitle>复制上一年数据</CardTitle>
        <CardDescription>适用于按学校和年份快速搭新年度档案，减少重复录入。</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4 md:grid-cols-3" onSubmit={onSubmit}>
          <div className="space-y-2 md:col-span-3">
            <Label htmlFor="clone-school">学校</Label>
            <Select id="clone-school" {...form.register("schoolId")}>
              {schools.map((school) => (
                <option key={school.id} value={school.id}>
                  {school.schoolName}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="fromYear">复制来源年份</Label>
            <Input id="fromYear" type="number" {...form.register("fromYear", { valueAsNumber: true })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="targetYear">目标年份</Label>
            <Input id="targetYear" type="number" {...form.register("targetYear", { valueAsNumber: true })} />
          </div>
          <div className="flex items-end">
            <Button className="w-full" disabled={pending}>
              {pending ? "复制中..." : "执行复制"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
