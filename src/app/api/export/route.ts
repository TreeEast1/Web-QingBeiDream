import { NextRequest, NextResponse } from "next/server";

import { getCompletenessOverview, getProductsOverview, getSchoolsOverview } from "@/lib/data-service";
import { buildCsv } from "@/lib/utils";

export async function GET(request: NextRequest) {
  const type = request.nextUrl.searchParams.get("type") ?? "schools";

  if (type === "completeness") {
    const rows = await getCompletenessOverview();
    const csv = buildCsv(
      rows.map((row) => ({
        学校: row.schoolName,
        地区: row.province ?? "",
        完整度: `${Math.round(row.completionRate * 100)}%`,
        缺失模块数: row.missingModules,
      })),
    );

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": "attachment; filename=completeness.csv",
      },
    });
  }

  if (type === "products") {
    const rows = await getProductsOverview();
    const csv = buildCsv(
      rows.map((row) => ({
        产品名称: row.productName,
        学年: row.academicYear ?? "",
        定位: row.positioning ?? "",
        目标对象: row.targetAudience ?? "",
        状态: row.status,
        模块数: row.sectionCount,
      })),
    );

    return new NextResponse(csv, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": "attachment; filename=products.csv",
      },
    });
  }

  const rows = await getSchoolsOverview();
  const csv = buildCsv(
    rows.map((row) => ({
      学校名称: row.schoolName,
      省份: row.province ?? "",
      城市: row.city ?? "",
      层次: row.level ?? "",
      完整度: `${Math.round(row.completionRate * 100)}%`,
      标签: row.tags.join("、"),
      摘要: row.summary,
    })),
  );

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=schools.csv",
    },
  });
}
