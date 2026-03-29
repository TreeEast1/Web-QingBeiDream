import { notFound } from "next/navigation";

import { ProductSectionForm } from "@/components/forms/product-section-form";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getProductDetail } from "@/lib/data-service";

export const dynamic = "force-dynamic";

type ProductDetailPageProps = {
  params: Promise<{ productId: string }>;
};

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { productId } = await params;
  const product = await getProductDetail(productId);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={product.productName}
        description={product.positioning ?? "暂无项目定位说明"}
        badge={product.status}
      />

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <Card>
          <CardHeader>
            <CardTitle>产品模块总览</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {product.sections.map((section) => (
              <div key={section.id} className="rounded-3xl border border-[var(--line)] bg-[var(--soft)] px-4 py-4">
                <h2 className="text-lg font-semibold text-[var(--ink)]">{section.sectionName}</h2>
                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[var(--muted)]">{section.content}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <ProductSectionForm productId={product.id} />
      </div>
    </div>
  );
}

