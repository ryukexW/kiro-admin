'use client';

import { useRef } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import { Skeleton } from './Skeleton';

export interface Column<T> {
  key: keyof T | string;
  label: string;
  render?: (value: unknown, row: T) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  onRowAction?: (action: string, row: T) => void;
}

const VIRTUALIZATION_THRESHOLD = 100;
const ROW_HEIGHT = 48;
const VISIBLE_HEIGHT = 480;

function VirtualizedBody<T>({
  data,
  columns,
  onRowAction,
}: {
  data: T[];
  columns: Column<T>[];
  onRowAction?: (action: string, row: T) => void;
}) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: data.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => ROW_HEIGHT,
    overscan: 5,
  });

  return (
    <div ref={parentRef} style={{ height: VISIBLE_HEIGHT, overflowY: 'auto' }}>
      <div style={{ height: virtualizer.getTotalSize(), position: 'relative' }}>
        {virtualizer.getVirtualItems().map((virtualRow) => {
          const row = data[virtualRow.index];
          return (
            <div
              key={virtualRow.key}
              style={{
                position: 'absolute',
                top: virtualRow.start,
                left: 0,
                right: 0,
                height: ROW_HEIGHT,
              }}
              className="flex items-center border-b border-gray-100"
            >
              {columns.map((col) => (
                <div key={String(col.key)} className="flex-1 px-4 py-2 text-sm text-gray-700 truncate">
                  {col.render
                    ? col.render(row[col.key as keyof T], row)
                    : String(row[col.key as keyof T] ?? '')}
                </div>
              ))}
              {onRowAction && (
                <div className="px-4 py-2 flex gap-2">
                  <button
                    onClick={() => onRowAction('view', row)}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => onRowAction('edit', row)}
                    className="text-xs text-gray-600 hover:underline"
                  >
                    Edit
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  isLoading = false,
  onRowAction,
}: DataTableProps<T>) {
  const useVirtualization = data.length > VIRTUALIZATION_THRESHOLD;

  return (
    <div className="w-full overflow-hidden rounded-lg border border-gray-200 bg-white">
      {/* Header */}
      <div className="flex border-b border-gray-200 bg-gray-50">
        {columns.map((col) => (
          <div key={String(col.key)} className="flex-1 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
            {col.label}
          </div>
        ))}
        {onRowAction && (
          <div className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
            Actions
          </div>
        )}
      </div>

      {/* Body */}
      {isLoading ? (
        <div className="divide-y divide-gray-100">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-3">
              {columns.map((col) => (
                <div key={String(col.key)} className="flex-1">
                  <Skeleton className="h-4 w-full" />
                </div>
              ))}
              {onRowAction && <Skeleton className="h-4 w-24" />}
            </div>
          ))}
        </div>
      ) : useVirtualization ? (
        <VirtualizedBody data={data} columns={columns} onRowAction={onRowAction} />
      ) : (
        <div className="divide-y divide-gray-100">
          {data.map((row, rowIndex) => (
            <div key={rowIndex} className="flex items-center hover:bg-gray-50">
              {columns.map((col) => (
                <div key={String(col.key)} className="flex-1 px-4 py-3 text-sm text-gray-700 truncate">
                  {col.render
                    ? col.render(row[col.key as keyof T], row)
                    : String(row[col.key as keyof T] ?? '')}
                </div>
              ))}
              {onRowAction && (
                <div className="px-4 py-3 flex gap-2">
                  <button
                    onClick={() => onRowAction('view', row)}
                    className="text-xs text-blue-600 hover:underline"
                  >
                    View Details
                  </button>
                  <button
                    onClick={() => onRowAction('edit', row)}
                    className="text-xs text-gray-600 hover:underline"
                  >
                    Edit
                  </button>
                </div>
              )}
            </div>
          ))}
          {data.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-gray-400">No data available</div>
          )}
        </div>
      )}
    </div>
  );
}
