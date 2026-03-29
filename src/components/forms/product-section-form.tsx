"use client";

import { useTransition } from "react";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { saveProductSection } from "@/actions/platform-actions";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const schema = z.object({
  sectionName: z.string().min(1),
  content: z.string().min(3),
  sourceLink: z.string().optional(),
  note: z.string().optional(),
});

type ProductSectionFormProps = {
  productId: string;
  defaultValues?: {
    sectionName?: string;
    content?: string;
    sourceLink?: string | null;
    note?: string | null;
  };
};

export function ProductSectionForm({ productId, defaultValues }: ProductSectionFormProps) {
  const [pending, startTransition] = useTransition();
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      sectionName: defaultValues?.sectionName ?? "",
      content: defaultValues?.content ?? "",
      sourceLink: defaultValues?.sourceLink ?? "",
      note: defaultValues?.note ?? "",
    },
  });

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await saveProductSection({ productId, ...values });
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
        <CardTitle>新增 / 更新产品模块</CardTitle>
        <CardDescription>支持维护课程体系、收费方案、师资模块、案例模块等内容。</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={onSubmit}>
          <div className="space-y-2">
            <Label htmlFor="sectionName">模块名称</Label>
            <Input id="sectionName" {...form.register("sectionName")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="content">模块内容</Label>
            <Textarea id="content" className="min-h-[180px]" {...form.register("content")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="sourceLink">来源链接</Label>
            <Input id="sourceLink" {...form.register("sourceLink")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="note">备注</Label>
            <Textarea id="note" {...form.register("note")} />
          </div>
          <div className="flex justify-end">
            <Button disabled={pending}>{pending ? "保存中..." : "保存产品模块"}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
