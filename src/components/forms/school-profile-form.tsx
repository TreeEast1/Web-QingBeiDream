"use client";

import { useTransition } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { saveSchoolProfile } from "@/actions/platform-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  schoolName: z.string().min(2, "请输入学校名称"),
  province: z.string().optional(),
  city: z.string().optional(),
  level: z.string().optional(),
  department: z.string().optional(),
  officialSite: z.string().optional(),
  strongBaseSite: z.string().optional(),
  contactPhone: z.string().optional(),
  contactEmail: z.string().optional(),
  trainingFeature: z.string().optional(),
  note: z.string().optional(),
});

type SchoolProfileFormProps = {
  defaultValues?: Partial<z.infer<typeof schema>> & { id?: string };
};

export function SchoolProfileForm({ defaultValues }: SchoolProfileFormProps) {
  const [pending, startTransition] = useTransition();
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      schoolName: defaultValues?.schoolName ?? "",
      province: defaultValues?.province ?? "",
      city: defaultValues?.city ?? "",
      level: defaultValues?.level ?? "985 / 双一流",
      department: defaultValues?.department ?? "教育部",
      officialSite: defaultValues?.officialSite ?? "",
      strongBaseSite: defaultValues?.strongBaseSite ?? "",
      contactPhone: defaultValues?.contactPhone ?? "",
      contactEmail: defaultValues?.contactEmail ?? "",
      trainingFeature: defaultValues?.trainingFeature ?? "",
      note: defaultValues?.note ?? "",
    },
  });

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await saveSchoolProfile({ id: defaultValues?.id, ...values });
      if (result.success) {
        toast.success(result.message);
        form.reset(values);
      } else {
        toast.error(result.message);
      }
    });
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle>学校基础信息录入</CardTitle>
        <CardDescription>用于新增高校骨架或补充联系方式、官网、培养特色等底层字段。</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="grid gap-4 md:grid-cols-2" onSubmit={onSubmit}>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="schoolName">学校名称</Label>
            <Input id="schoolName" {...form.register("schoolName")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="province">省份</Label>
            <Input id="province" {...form.register("province")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="city">城市</Label>
            <Input id="city" {...form.register("city")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="level">层次</Label>
            <Input id="level" {...form.register("level")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="department">主管部门</Label>
            <Input id="department" {...form.register("department")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="officialSite">官网</Label>
            <Input id="officialSite" {...form.register("officialSite")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="strongBaseSite">强基专题页</Label>
            <Input id="strongBaseSite" {...form.register("strongBaseSite")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contactPhone">联系电话</Label>
            <Input id="contactPhone" {...form.register("contactPhone")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contactEmail">联系邮箱</Label>
            <Input id="contactEmail" {...form.register("contactEmail")} />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="trainingFeature">培养特色</Label>
            <Textarea id="trainingFeature" {...form.register("trainingFeature")} />
          </div>
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="note">备注</Label>
            <Textarea id="note" {...form.register("note")} />
          </div>
          <div className="md:col-span-2 flex justify-end">
            <Button disabled={pending}>{pending ? "保存中..." : "保存学校信息"}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

