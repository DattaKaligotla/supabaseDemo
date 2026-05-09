import { useParams } from 'common'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button, Input, Select_Shadcn_, SelectContent_Shadcn_, SelectItem_Shadcn_, SelectTrigger_Shadcn_, SelectValue_Shadcn_ } from 'ui'

type TableName = 'users' | 'organizations' | 'products' | 'orders'

const TABLE_FIELDS: Record<TableName, Array<{ name: string; label: string; type: string; placeholder: string }>> = {
  users: [
    { name: 'email', label: 'Email', type: 'email', placeholder: 'user@example.com' },
    { name: 'name', label: 'Name', type: 'text', placeholder: 'Sarah Chen' },
    { name: 'role', label: 'Role', type: 'text', placeholder: 'admin, member, viewer' },
  ],
  organizations: [
    { name: 'name', label: 'Name', type: 'text', placeholder: 'Acme Corp' },
    { name: 'plan', label: 'Plan', type: 'text', placeholder: 'free, pro, enterprise' },
    { name: 'domain', label: 'Domain', type: 'text', placeholder: 'acme.com' },
  ],
  products: [
    { name: 'name', label: 'Name', type: 'text', placeholder: 'Pro Subscription' },
    { name: 'price', label: 'Price', type: 'number', placeholder: '49.00' },
    { name: 'sku', label: 'SKU', type: 'text', placeholder: 'PRO-SUB-001' },
  ],
  orders: [
    { name: 'user_id', label: 'User ID', type: 'number', placeholder: '1' },
    { name: 'product_id', label: 'Product ID', type: 'number', placeholder: '1' },
    { name: 'amount', label: 'Amount', type: 'number', placeholder: '49.00' },
    { name: 'status', label: 'Status', type: 'text', placeholder: 'pending, completed, failed' },
  ],
}

export const SeedTestRowPanel = () => {
  const { ref: projectRef } = useParams()
  const [selectedTable, setSelectedTable] = useState<TableName | ''>('')
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)

  const handleTableChange = (value: string) => {
    setSelectedTable(value as TableName)
    setFormData({})
  }

  const handleInputChange = (fieldName: string, value: string) => {
    setFormData((prev) => ({ ...prev, [fieldName]: value }))
  }

  const handleAddRow = async () => {
    if (!selectedTable || !projectRef) return

    setIsLoading(true)
    try {
      const response = await fetch('/api/seed-row', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectRef,
          table: selectedTable,
          data: formData,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to insert row')
      }

      toast.success(`Row added successfully to ${selectedTable}`)
      setFormData({})

      // Optionally refresh the table view if it's the current table
      window.location.reload()
    } catch (error) {
      console.error('Error adding row:', error)
      toast.error(error instanceof Error ? error.message : 'Failed to add row')
    } finally {
      setIsLoading(false)
    }
  }

  const isAddButtonDisabled = !selectedTable || isLoading

  return (
    <div
      className="fixed bottom-5 right-5 w-[340px] max-h-[80vh] overflow-y-auto bg-surface-100 border border-default rounded-xl p-4.5 shadow-lg z-[9999]"
      style={{ fontFamily: 'inherit' }}
    >
      <div className="text-sm font-semibold mb-4">Seed test row</div>

      <div className="mb-4">
        <label className="block text-xs font-medium mb-1.5">Table</label>
        <Select_Shadcn_ value={selectedTable} onValueChange={handleTableChange}>
          <SelectTrigger_Shadcn_ className="w-full">
            <SelectValue_Shadcn_ placeholder="Select a table..." />
          </SelectTrigger_Shadcn_>
          <SelectContent_Shadcn_>
            <SelectItem_Shadcn_ value="users">users</SelectItem_Shadcn_>
            <SelectItem_Shadcn_ value="organizations">organizations</SelectItem_Shadcn_>
            <SelectItem_Shadcn_ value="products">products</SelectItem_Shadcn_>
            <SelectItem_Shadcn_ value="orders">orders</SelectItem_Shadcn_>
          </SelectContent_Shadcn_>
        </Select_Shadcn_>
      </div>

      {selectedTable && (
        <div className="mb-4 space-y-3">
          {TABLE_FIELDS[selectedTable].map((field) => (
            <div key={field.name}>
              <label className="block text-xs font-medium mb-1.5">{field.label}</label>
              <Input
                type={field.type}
                value={formData[field.name] || ''}
                onChange={(e) => handleInputChange(field.name, e.target.value)}
                placeholder={field.placeholder}
                step={field.type === 'number' ? '0.01' : undefined}
              />
            </div>
          ))}
        </div>
      )}

      <Button
        type="primary"
        block
        onClick={handleAddRow}
        disabled={isAddButtonDisabled}
        loading={isLoading}
      >
        Add row
      </Button>
    </div>
  )
}
