'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, ArrowUp, ChevronDown } from 'lucide-react';
import { EASE_OUT, MOTION_DURATION, staggerRowTransition } from '@/lib/motion';
import { cn } from '@/lib/utils';
import { EmptyState, ErrorState } from './EmptyState';
import { TableRowSkeleton } from './Skeleton';

export interface Column<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  render: (row: T) => React.ReactNode;
  sortValue?: (row: T) => string | number;
  className?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  keyExtractor: (row: T) => string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  onRowClick?: (row: T) => void;
  renderExpandedRow?: (row: T) => React.ReactNode;
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  loading,
  error,
  onRetry,
  emptyTitle = 'No records found',
  emptyDescription = 'Try adjusting your filters or creating a new record.',
  onRowClick,
  renderExpandedRow,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [expandedKey, setExpandedKey] = useState<string | null>(null);

  const sortedData = useMemo(() => {
    if (!sortKey) return data;
    const col = columns.find((c) => c.key === sortKey);
    if (!col?.sortValue) return data;
    const getter = col.sortValue;
    return [...data].sort((a, b) => {
      const av = getter(a);
      const bv = getter(b);
      if (av === bv) return 0;
      const cmp = av > bv ? 1 : -1;
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [data, columns, sortKey, sortDir]);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

  return (
    <AnimatePresence mode="wait">
      {loading ? (
        <motion.div
          key="table-skeleton"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: MOTION_DURATION.fast }}
        >
          <TableRowSkeleton rows={4} />
        </motion.div>
      ) : error ? (
        <motion.div
          key="table-error"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: MOTION_DURATION.base }}
        >
          <ErrorState message={error} onRetry={onRetry} />
        </motion.div>
      ) : !data.length ? (
        <motion.div
          key="table-empty"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: MOTION_DURATION.base }}
        >
          <EmptyState title={emptyTitle} description={emptyDescription} />
        </motion.div>
      ) : (
        <motion.div
          key="table-content"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: MOTION_DURATION.base, ease: EASE_OUT }}
          className="space-y-2.5 overflow-x-auto"
        >
          <div className="min-w-[680px] space-y-2.5">
            {/* Subtle column headers with animated sort arrows */}
            <div
              className="grid gap-3 px-5 py-2 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]"
              style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}
            >
              {columns.map((col) => {
                const isSorted = sortKey === col.key;
                return (
                  <div key={col.key} className={cn(col.align === 'right' && 'flex justify-end', col.className)}>
                    {col.sortValue ? (
                      <button
                        type="button"
                        onClick={() => handleSort(col.key)}
                        className="inline-flex items-center gap-1 hover:text-[var(--text-primary)] transition-colors"
                      >
                        <span>{col.header}</span>
                        <motion.span
                          animate={{ rotate: isSorted && sortDir === 'asc' ? 180 : 0 }}
                          transition={{ duration: MOTION_DURATION.fast }}
                          className={cn(isSorted ? 'text-[#7BEA5A]' : 'opacity-40')}
                        >
                          {sortDir === 'asc' && isSorted ? (
                            <ArrowUp className="h-3 w-3" />
                          ) : (
                            <ArrowDown className="h-3 w-3" />
                          )}
                        </motion.span>
                      </button>
                    ) : (
                      <span>{col.header}</span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Individual rounded dark row cards with staggered reveal & expandable detail */}
            {sortedData.map((row, index) => {
              const rowKey = keyExtractor(row);
              const isExpanded = expandedKey === rowKey;
              return (
                <motion.div
                  key={rowKey}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={staggerRowTransition(index)}
                  className="gp-panel gp-card-interactive overflow-hidden"
                >
                  <div
                    onClick={() => {
                      if (renderExpandedRow) {
                        setExpandedKey(isExpanded ? null : rowKey);
                      } else if (onRowClick) {
                        onRowClick(row);
                      }
                    }}
                    className={cn(
                      'grid items-center gap-3 px-5 py-3.5 transition-colors',
                      (onRowClick || renderExpandedRow) && 'cursor-pointer hover:bg-white/[0.02]'
                    )}
                    style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}
                  >
                    {columns.map((col, colIdx) => (
                      <div
                        key={col.key}
                        className={cn(
                          'min-w-0 text-sm text-[var(--text-primary)] flex items-center gap-2',
                          col.align === 'right' && 'justify-end',
                          col.className
                        )}
                      >
                        <div className="min-w-0 flex-1">{col.render(row)}</div>
                        {renderExpandedRow && colIdx === columns.length - 1 && (
                          <motion.span
                            animate={{ rotate: isExpanded ? 180 : 0 }}
                            transition={{ duration: MOTION_DURATION.fast }}
                            className="text-[var(--text-muted)] shrink-0"
                          >
                            <ChevronDown className="h-4 w-4" />
                          </motion.span>
                        )}
                      </div>
                    ))}
                  </div>

                  <AnimatePresence initial={false}>
                    {renderExpandedRow && isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: MOTION_DURATION.base, ease: EASE_OUT }}
                        className="overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)]/40"
                      >
                        <div className="px-5 py-4">{renderExpandedRow(row)}</div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
