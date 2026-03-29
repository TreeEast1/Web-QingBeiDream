"use client";

import { useTransition } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { saveCompletenessRecord } from "@/actions/platform-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { completenessModules } from "@/lib/seed-data";

const schema = z.object({
  schoolId: z.string().min(1),
  moduleName: z.string().min(1),
  year: z.number().int(),
  isCompleted: z.string(),
  missingCount: z.number().int().nonnegative(),
  missingFieldsText: z.string().optional(),
  note: z.string().optional(),
});

type CompletenessFormProps = {
  schools: Array<{ id: string; schoolName: string }>;
};

export function CompletenessForm({ schools }: CompletenessFormProps) {
  const [pending, startTransition] = useTransition();
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      schoolId: schools[0]?.id ?? "",
      moduleName: completenessModules[0],
      year: 2025,
      isCompleted: "false",
      missingCount: 3,
      missingFieldsText: "来源链接, 备注说明, 年度变化说明",
      note: "",
    },
  });

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await saveCompletenessRecord({
        schoolId: values.schoolId,
        moduleName: values.moduleName,
        year: values.year,
        isCompleted: values.isCompleted === "true",
        missingCount: values.missingCount,
        missingFields: values.missingFieldsText
          ? values.missingFieldsText.split(",").map((item) => item.trim()).filter(Boolean)
          : [],
        note: values.note,
      });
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
        <CardTitle>完整度检查录入</CardTitle>
        <CardDescription>用于生成待补全清单、缺失字段提示和完整度统计。</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={onSubmit}>
          <div className="space-y-2">
            <Label htmlFor="completeness-school">学校</Label>
            <Select id="completeness-school" {...form.register("schoolId")}>
              {schools.map((school) => (
                <option key={school.id} value={school.id}>
                  {school.schoolName}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="moduleName">模块</Label>
            <Select id="moduleName" {...form.register("moduleName")}>
              {completenessModules.map((module) => (
                <option key={module} value={module}>
                  {module}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="year">年份</Label>
            <Input id="year" type="number" {...form.register("year", { valueAsNumber: true })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="isCompleted">是否完成</Label>
            <Select id="isCompleted" {...form.register("isCompleted")}>
              <option value="false">未完成</option>
              <option value="true">已完成</option>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="missingCount">缺失字段数</Label>
            <Input id="missingCount" type="number" {...form.register("missingCount", { valueAsNumber: true })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="missingFieldsText">缺失字段</Label>
            <Input id="missingFieldsText" {...form.register("missingFieldsText")} />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="completeness-note">检查备注</Label>
            <Textarea id="completeness-note" {...form.register("note")} />
          </div>
          <div className="md:col-span-2 flex justify-end">
            <Button disabled={pending}>{pending ? "保存中..." : "保存完整度记录"}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
