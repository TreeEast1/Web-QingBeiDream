"use client";

import { useTransition } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { saveMajor } from "@/actions/platform-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  schoolId: z.string().min(1),
  year: z.number().int(),
  majorGroup: z.string().optional(),
  majorName: z.string().min(2),
  subjectRequirement: z.string().optional(),
  trainingFeature: z.string().optional(),
  remarks: z.string().optional(),
  sourceLink: z.string().optional(),
  workflowStatus: z.string(),
});

type MajorFormProps = {
  schools: Array<{ id: string; schoolName: string }>;
};

export function MajorForm({ schools }: MajorFormProps) {
  const [pending, startTransition] = useTransition();
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      schoolId: schools[0]?.id ?? "",
      year: 2025,
      majorGroup: "",
      majorName: "",
      subjectRequirement: "",
      trainingFeature: "",
      remarks: "",
      sourceLink: "",
      workflowStatus: "草稿",
    },
  });

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await saveMajor(values);
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
      if (result.success) {
        form.reset({ ...values, majorName: "", subjectRequirement: "", trainingFeature: "", remarks: "", sourceLink: "" });
      }
    });
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>招生专业录入</CardTitle>
        <CardDescription>支持按学校、年份、专业组维护专业名称、选科要求和培养特色。</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={onSubmit}>
          <div className="space-y-2">
            <Label htmlFor="major-school">学校</Label>
            <Select id="major-school" {...form.register("schoolId")}>
              {schools.map((school) => (
                <option key={school.id} value={school.id}>
                  {school.schoolName}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="major-year">年份</Label>
            <Input id="major-year" type="number" {...form.register("year", { valueAsNumber: true })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="major-group">专业组</Label>
            <Input id="major-group" {...form.register("majorGroup")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="major-name">专业名称</Label>
            <Input id="major-name" {...form.register("majorName")} />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="subjectRequirement">选科要求</Label>
            <Input id="subjectRequirement" {...form.register("subjectRequirement")} />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="trainingFeature">培养特色</Label>
            <Textarea id="trainingFeature" {...form.register("trainingFeature")} />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="remarks">备注</Label>
            <Textarea id="remarks" {...form.register("remarks")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sourceLink">来源链接</Label>
            <Input id="sourceLink" {...form.register("sourceLink")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="workflowStatus">流程状态</Label>
            <Select id="workflowStatus" {...form.register("workflowStatus")}>
              {["草稿", "待审核", "已通过", "已退回"].map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-2 flex justify-end">
            <Button disabled={pending}>{pending ? "保存中..." : "新增招生专业"}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
