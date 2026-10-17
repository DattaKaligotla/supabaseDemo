import type { PostgresTable } from '@supabase/postgres-meta'
import { Check } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'

import { Button, copyToClipboard } from 'ui'

import { tablesToSQL } from '@/lib/helpers'

interface SchemaSnapshotCardProps {
  tables: PostgresTable[]
}

export const SchemaSnapshotCard = ({ tables }: SchemaSnapshotCardProps) => {
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => setCopied(false), 2000)
      return () => clearTimeout(timer)
    }
  }, [copied])

  // Calculate statistics
  const totalTables = tables.length
  const totalForeignKeys = tables.reduce((count, table) => {
    return count + (table.relationships?.length ?? 0)
  }, 0)
  const totalColumns = tables.reduce((count, table) => {
    return count + (table.columns?.length ?? 0)
  }, 0)

  // Note: Row count is not available in the table metadata
  // Using a placeholder value as mentioned in the request
  const totalRows = 80

  const copyUsersTableAsSQL = () => {
    // Find the users table
    const usersTable = tables.find((table) => table.name === 'users')

    if (usersTable) {
      const sql = tablesToSQL([usersTable])
      copyToClipboard(sql)
      setCopied(true)
      toast.success('Successfully copied users table as SQL')
    } else {
      // If no users table, copy all tables
      const sql = tablesToSQL(tables)
      copyToClipboard(sql)
      setCopied(true)
      toast.success('Successfully copied schema as SQL')
    }
  }

  return (
    <div className="fixed bottom-6 right-6 w-[280px] bg-surface-100 border border-default rounded-lg p-[18px] shadow-lg z-[1000]">
      <div className="text-[15px] font-semibold mb-3.5">Schema Snapshot</div>

      <div className="flex flex-col gap-2 mb-4">
        <div className="flex justify-between text-[13px]">
          <span className="text-foreground-light">Tables</span>
          <span className="font-medium">{totalTables}</span>
        </div>
        <div className="flex justify-between text-[13px]">
          <span className="text-foreground-light">Foreign Keys</span>
          <span className="font-medium">{totalForeignKeys}</span>
        </div>
        <div className="flex justify-between text-[13px]">
          <span className="text-foreground-light">Columns</span>
          <span className="font-medium">{totalColumns}</span>
        </div>
        <div className="flex justify-between text-[13px]">
          <span className="text-foreground-light">Total Rows</span>
          <span className="font-medium">{totalRows}</span>
        </div>
      </div>

      <Button
        type="default"
        size="tiny"
        className="w-full"
        onClick={copyUsersTableAsSQL}
      >
        Copy as SQL
      </Button>

      {copied && (
        <div className="mt-2.5 px-3 py-1.5 bg-brand-500 text-white rounded-md text-xs font-medium text-center flex items-center justify-center gap-1.5">
          <Check size={14} />
          <span>Copied!</span>
        </div>
      )}
    </div>
  )
}
