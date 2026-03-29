"use client";
/* eslint-disable react-hooks/incompatible-library */

import { useMemo, useState } from "react";
import { ChevronsDownUp, Eye, EyeOff } from "lucide-react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
} from "@tanstack/react-table";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { SchoolOverview } from "@/lib/data-service";
import { formatPercent } from "@/lib/utils";

type SchoolsTableProps = {
  data: SchoolOverview[];
};

export function SchoolsTable({ data }: SchoolsTableProps) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>({
    city: true,
    level: true,
    tags: true,
    completionRate: true,
  });

  const columns = useMemo<ColumnDef<SchoolOverview>[]>(
    () => [
      {
        accessorKey: "schoolName",
        header: "学校",
        cell: ({ row }) => <div className="font-medium text-[var(--ink)]">{row.original.schoolName}</div>,
      },
      {
        accessorKey: "province",
        header: "省份",
      },
      {
        accessorKey: "city",
        header: "城市",
      },
      {
        accessorKey: "level",
        header: "层次",
      },
      {
        accessorKey: "tags",
        header: "标签",
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-2">
            {row.original.tags.length === 0 ? <span className="text-[var(--muted)]">待补充</span> : null}
            {row.original.tags.map((tag) => (
              <Badge key={tag}>{tag}</Badge>
            ))}
          </div>
        ),
      },
      {
        accessorKey: "completionRate",
        header: "完整度",
        cell: ({ row }) => formatPercent(row.original.completionRate, 0),
      },
    ],
    [],
  );

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnVisibility: visibleColumns,
    },
    onSortingChange: setSorting,
    onColumnVisibilityChange: setVisibleColumns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {table.getAllColumns().filter((column) => column.getCanHide()).map((column) => (
          <Button
            key={column.id}
            type="button"
            variant="secondary"
            size="sm"
            className="gap-2"
            onClick={() => column.toggleVisibility()}
          >
            {column.getIsVisible() ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            {String(column.columnDef.header)}
          </Button>
        ))}
      </div>

      <div className="overflow-hidden rounded-3xl border border-[var(--line)] bg-white">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : (
                      <button
                        className="inline-flex items-center gap-1"
                        onClick={header.column.getToggleSortingHandler()}
                        type="button"
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        <ChevronsDownUp className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id}>{flexRender(cell.column.columnDef.cell, cell.getContext())}</TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
