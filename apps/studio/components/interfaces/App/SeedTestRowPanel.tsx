import { useEffect, useState } from 'react'

type TableName = 'users' | 'organizations' | 'products' | 'orders'

interface TableSchemas {
  users: string[]
  organizations: string[]
  products: string[]
  orders: string[]
}

// Define the schema structure for each table
const FIELD_TYPES: Record<string, Record<string, 'text' | 'email' | 'number'>> = {
  users: {
    name: 'text',
    email: 'email',
    role: 'text',
  },
  organizations: {
    name: 'text',
    slug: 'text',
    description: 'text',
  },
  products: {
    name: 'text',
    price: 'number',
    description: 'text',
    sku: 'text',
  },
  orders: {
    user_id: 'number',
    product_id: 'number',
    quantity: 'number',
    status: 'text',
  },
}

export function SeedTestRowPanel() {
  const [selectedTable, setSelectedTable] = useState<TableName | ''>('')
  const [formData, setFormData] = useState<Record<string, any>>({})
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const fields = selectedTable ? FIELD_TYPES[selectedTable] : {}

  useEffect(() => {
    // Reset form data when table changes
    if (selectedTable) {
      const initialData: Record<string, any> = {}
      Object.keys(fields).forEach((field) => {
        initialData[field] = fields[field] === 'number' ? 0 : ''
      })
      setFormData(initialData)
    }
    setStatusMessage(null)
  }, [selectedTable])

  const handleTableChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedTable(e.target.value as TableName | '')
  }

  const handleFieldChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: fields[field] === 'number' ? (value === '' ? 0 : parseFloat(value)) : value,
    }))
  }

  const handleSubmit = async () => {
    if (!selectedTable) return

    setIsSubmitting(true)
    setStatusMessage(null)

    try {
      const response = await fetch('/api/seed-test-row', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          table: selectedTable,
          data: formData,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error?.message || 'Failed to insert row')
      }

      setStatusMessage({
        type: 'success',
        message: `Row added successfully to ${selectedTable}!`,
      })

      // Reset form
      const initialData: Record<string, any> = {}
      Object.keys(fields).forEach((field) => {
        initialData[field] = fields[field] === 'number' ? 0 : ''
      })
      setFormData(initialData)
    } catch (error) {
      setStatusMessage({
        type: 'error',
        message: error instanceof Error ? error.message : 'An error occurred',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        width: '320px',
        maxHeight: '600px',
        overflowY: 'auto',
        background: 'rgba(255, 255, 255, 0.98)',
        border: '1px solid rgba(0, 0, 0, 0.12)',
        borderRadius: '8px',
        padding: '16px',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
        fontFamily: 'inherit',
        color: 'inherit',
        zIndex: 9999,
      }}
    >
      <div
        style={{
          fontSize: '14px',
          fontWeight: 600,
          marginBottom: '16px',
          paddingBottom: '12px',
          borderBottom: '1px solid rgba(0, 0, 0, 0.08)',
        }}
      >
        Seed test row
      </div>

      <label
        style={{
          display: 'block',
          fontSize: '13px',
          fontWeight: 500,
          marginBottom: '6px',
        }}
      >
        Table
      </label>
      <select
        value={selectedTable}
        onChange={handleTableChange}
        style={{
          width: '100%',
          padding: '8px 12px',
          border: '1px solid #d4d4d8',
          borderRadius: '6px',
          background: '#fff',
          fontFamily: 'inherit',
          marginBottom: '16px',
          cursor: 'pointer',
        }}
      >
        <option value="">Select a table...</option>
        <option value="users">users</option>
        <option value="organizations">organizations</option>
        <option value="products">products</option>
        <option value="orders">orders</option>
      </select>

      {selectedTable && (
        <div style={{ display: 'block', marginBottom: '16px' }}>
          <div>
            {Object.entries(fields).map(([field, type]) => (
              <div key={field} style={{ marginBottom: '12px' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    fontWeight: 500,
                    marginBottom: '4px',
                    color: '#52525b',
                  }}
                >
                  {field}
                </label>
                <input
                  type={type === 'number' ? 'number' : type === 'email' ? 'email' : 'text'}
                  value={formData[field] || ''}
                  onChange={(e) => handleFieldChange(field, e.target.value)}
                  style={{
                    width: '100%',
                    padding: '6px 10px',
                    border: '1px solid #d4d4d8',
                    borderRadius: '4px',
                    fontSize: '13px',
                    fontFamily: 'inherit',
                  }}
                  step={type === 'number' ? '0.01' : undefined}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      <button
        onClick={handleSubmit}
        disabled={!selectedTable || isSubmitting}
        style={{
          width: '100%',
          padding: '10px 16px',
          background: '#171717',
          color: '#fff',
          border: 'none',
          borderRadius: '6px',
          fontFamily: 'inherit',
          fontWeight: 500,
          cursor: selectedTable && !isSubmitting ? 'pointer' : 'not-allowed',
          opacity: selectedTable && !isSubmitting ? 1 : 0.4,
          pointerEvents: selectedTable && !isSubmitting ? 'auto' : 'none',
        }}
      >
        {isSubmitting ? 'Adding...' : 'Add row'}
      </button>

      {statusMessage && (
        <div
          style={{
            marginTop: '12px',
            fontSize: '12px',
            padding: '8px 12px',
            borderRadius: '4px',
            display: 'block',
            background: statusMessage.type === 'success' ? '#dcfce7' : '#fee2e2',
            color: statusMessage.type === 'success' ? '#166534' : '#991b1b',
            border: `1px solid ${statusMessage.type === 'success' ? '#86efac' : '#fca5a5'}`,
          }}
        >
          {statusMessage.message}
        </div>
      )}
    </div>
  )
}
