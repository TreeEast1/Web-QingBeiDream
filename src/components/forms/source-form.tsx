"use client";

import { useTransition } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { saveSource } from "@/actions/platform-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  title: z.string().min(2),
  url: z.string().url(),
  sourceType: z.string().min(1),
  reliabilityLevel: z.string().min(1),
  publisher: z.string().optional(),
  publishDate: z.string().optional(),
  note: z.string().optional(),
  schoolId: z.string().optional(),
  moduleType: z.string().optional(),
  year: z.number().int().optional(),
});

type SourceFormProps = {
  schools: Array<{ id: string; schoolName: string }>;
};

export function SourceForm({ schools }: SourceFormProps) {
  const [pending, startTransition] = useTransition();
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      url: "",
      sourceType: "官方招生网",
      reliabilityLevel: "高",
      publisher: "",
      publishDate: "",
      note: "",
      schoolId: schools[0]?.id ?? "",
      moduleType: "schools",
      year: 2025,
    },
  });

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await saveSource(values);
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
      if (result.success) {
        form.reset({ ...values, title: "", url: "", note: "" });
      }
    });
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>来源链接录入</CardTitle>
        <CardDescription>统一维护来源类型、可靠性、发布方和学校模块绑定关系。</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={onSubmit}>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="source-title">来源标题</Label>
            <Input id="source-title" {...form.register("title")} />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="source-url">来源链接</Label>
            <Input id="source-url" {...form.register("url")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="source-type">来源类型</Label>
            <Select id="source-type" {...form.register("sourceType")}>
              {["官方招生网", "阳光高考平台", "高校本科招生网", "教育部", "自主选拔在线", "考生回忆", "培训机构整理", "其他"].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="reliabilityLevel">可靠性等级</Label>
            <Select id="reliabilityLevel" {...form.register("reliabilityLevel")}>
              {["高", "中", "低"].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="publisher">发布方</Label>
            <Input id="publisher" {...form.register("publisher")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="publishDate">发布日期</Label>
            <Input id="publishDate" type="date" {...form.register("publishDate")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="source-school">绑定学校</Label>
            <Select id="source-school" {...form.register("schoolId")}>
              {schools.map((school) => (
                <option key={school.id} value={school.id}>
                  {school.schoolName}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="moduleType">绑定模块</Label>
            <Select id="moduleType" {...form.register("moduleType")}>
              {["schools", "majors", "enrollment_plans", "exam_arrangements", "score_lines", "policy_changes"].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="source-note">备注</Label>
            <Textarea id="source-note" {...form.register("note")} />
          </div>
          <div className="md:col-span-2 flex justify-end">
            <Button disabled={pending}>{pending ? "保存中..." : "保存来源链接"}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
