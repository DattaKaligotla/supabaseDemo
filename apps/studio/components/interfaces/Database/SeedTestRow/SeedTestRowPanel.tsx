'use client'

import { useState } from 'react'
import { Button, Input, Label, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from 'ui'
import { toast } from 'sonner'
import { useProjectApiUrl } from '@/data/config/project-endpoint-query'

const TABLES = [
  { name: 'users', columns: ['email', 'name', 'role'] },
  { name: 'organizations', columns: ['name', 'domain', 'plan'] },
  { name: 'products', columns: ['name', 'sku', 'price', 'stock'] },
  { name: 'orders', columns: ['user_id', 'product_id', 'quantity', 'status', 'total'] },
]

interface SeedTestRowPanelProps {
  projectRef: string
}

export function SeedTestRowPanel({ projectRef }: SeedTestRowPanelProps) {
  const [selectedTable, setSelectedTable] = useState<string>('')
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  const { data: projectApiUrl } = useProjectApiUrl({ projectRef })
  const currentTable = TABLES.find((t) => t.name === selectedTable)

  const handleTableChange = (tableName: string) => {
    setSelectedTable(tableName)
    setFormData({})
  }

  const handleInputChange = (columnName: string, value: string) => {
    setFormData((prev) => ({ ...prev, [columnName]: value }))
  }

  const handleSubmit = async () => {
    if (!selectedTable || !currentTable || !projectApiUrl) return

    setIsSubmitting(true)
    try {
      const response = await fetch('/api/seed-test-row', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectRef,
          projectApiUrl,
          table: selectedTable,
          data: formData,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to insert row')
      }

      toast.success(`Row added to ${selectedTable}`)
      setFormData({})
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to add row')
    } finally {
      setIsSubmitting(false)
    }
  }

  const getInputType = (tableName: string, columnName: string): string => {
    if (columnName.includes('email')) return 'email'
    if (
      columnName.includes('price') ||
      columnName.includes('total') ||
      columnName === 'stock' ||
      columnName === 'quantity'
    ) {
      return 'number'
    }
    if (columnName.includes('_id')) return 'number'
    return 'text'
  }

  const getPlaceholder = (tableName: string, columnName: string): string => {
    const placeholders: Record<string, Record<string, string>> = {
      users: {
        email: 'user@example.com',
        name: 'Jane Smith',
        role: 'user',
      },
      organizations: {
        name: 'Acme Corp',
        domain: 'acme.com',
        plan: 'free',
      },
      products: {
        name: 'Premium Widget',
        sku: 'WDG-001',
        price: '49.99',
        stock: '100',
      },
      orders: {
        user_id: '1',
        product_id: '1',
        quantity: '1',
        status: 'pending',
        total: '99.99',
      },
    }

    return placeholders[tableName]?.[columnName] || columnName
  }

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        width: '320px',
        maxHeight: '80vh',
        overflowY: 'auto',
        background: 'var(--background-surface-200)',
        border: '1px solid var(--border-default)',
        borderRadius: '10px',
        padding: '18px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
        zIndex: 9999,
      }}
    >
      <div
        style={{
          fontSize: '15px',
          fontWeight: 600,
          marginBottom: '16px',
        }}
      >
        Seed test row
      </div>

      <div style={{ marginBottom: '16px' }}>
        <Label htmlFor="table-select" style={{ marginBottom: '6px' }}>
          Table
        </Label>
        <Select value={selectedTable} onValueChange={handleTableChange}>
          <SelectTrigger id="table-select">
            <SelectValue placeholder="Select a table..." />
          </SelectTrigger>
          <SelectContent>
            {TABLES.map((table) => (
              <SelectItem key={table.name} value={table.name}>
                {table.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {currentTable && (
        <div style={{ marginBottom: '16px' }}>
          {currentTable.columns.map((column) => {
            const inputType = getInputType(currentTable.name, column)
            const isSelect = ['role', 'plan', 'status'].includes(column)

            return (
              <div key={column} style={{ marginBottom: '12px' }}>
                <Label htmlFor={`input-${column}`} style={{ marginBottom: '6px' }}>
                  {column.replace(/_/g, ' ')}
                </Label>
                {isSelect ? (
                  <Select
                    value={formData[column] || ''}
                    onValueChange={(value) => handleInputChange(column, value)}
                  >
                    <SelectTrigger id={`input-${column}`}>
                      <SelectValue placeholder={`Select ${column}...`} />
                    </SelectTrigger>
                    <SelectContent>
                      {column === 'role' && (
                        <>
                          <SelectItem value="user">user</SelectItem>
                          <SelectItem value="admin">admin</SelectItem>
                          <SelectItem value="moderator">moderator</SelectItem>
                        </>
                      )}
                      {column === 'plan' && (
                        <>
                          <SelectItem value="free">free</SelectItem>
                          <SelectItem value="pro">pro</SelectItem>
                          <SelectItem value="enterprise">enterprise</SelectItem>
                        </>
                      )}
                      {column === 'status' && (
                        <>
                          <SelectItem value="pending">pending</SelectItem>
                          <SelectItem value="processing">processing</SelectItem>
                          <SelectItem value="shipped">shipped</SelectItem>
                          <SelectItem value="delivered">delivered</SelectItem>
                          <SelectItem value="cancelled">cancelled</SelectItem>
                        </>
                      )}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    id={`input-${column}`}
                    type={inputType}
                    placeholder={getPlaceholder(currentTable.name, column)}
                    value={formData[column] || ''}
                    onChange={(e) => handleInputChange(column, e.target.value)}
                    step={inputType === 'number' && column.includes('price') ? '0.01' : undefined}
                    min={inputType === 'number' ? '0' : undefined}
                  />
                )}
              </div>
            )
          })}
        </div>
      )}

      <Button
        type="primary"
        block
        disabled={!selectedTable || isSubmitting}
        loading={isSubmitting}
        onClick={handleSubmit}
      >
        Add row
      </Button>
    </div>
  )
}
