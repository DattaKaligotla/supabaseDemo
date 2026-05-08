import { useState, useEffect } from 'react'
import { Database } from '@/lib/schema'

type TableName = 'users' | 'organizations' | 'products' | 'orders'

// Define the schema for each table with their fields
const tableSchemas: Record<
  TableName,
  Array<{
    name: string
    label: string
    type: 'text' | 'number' | 'email'
    required?: boolean
  }>
> = {
  users: [
    { name: 'name', label: 'Name', type: 'text', required: true },
    { name: 'email', label: 'Email', type: 'email', required: true },
    { name: 'role', label: 'Role', type: 'text' },
  ],
  organizations: [
    { name: 'name', label: 'Name', type: 'text', required: true },
    { name: 'industry', label: 'Industry', type: 'text' },
    { name: 'employee_count', label: 'Employee Count', type: 'number' },
    { name: 'website', label: 'Website', type: 'text' },
  ],
  products: [
    { name: 'name', label: 'Name', type: 'text', required: true },
    { name: 'description', label: 'Description', type: 'text' },
    { name: 'price', label: 'Price', type: 'number' },
    { name: 'category', label: 'Category', type: 'text' },
    { name: 'stock_quantity', label: 'Stock Quantity', type: 'number' },
  ],
  orders: [
    { name: 'user_id', label: 'User ID', type: 'number' },
    { name: 'product_id', label: 'Product ID', type: 'number' },
    { name: 'quantity', label: 'Quantity', type: 'number' },
    { name: 'total_amount', label: 'Total Amount', type: 'number' },
    { name: 'status', label: 'Status', type: 'text' },
  ],
}

export default function SeedTestRow() {
  const [isVisible, setIsVisible] = useState(true)
  const [selectedTable, setSelectedTable] = useState<TableName | ''>('')
  const [formData, setFormData] = useState<Record<string, string>>({})
  const [status, setStatus] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Reset form when table changes
  useEffect(() => {
    setFormData({})
    setStatus('')
  }, [selectedTable])

  const handleTableChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedTable(e.target.value as TableName | '')
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async () => {
    if (!selectedTable) return

    setIsSubmitting(true)
    setStatus('Adding row...')

    try {
      const response = await fetch('/api/seed-row', {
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

      if (response.ok) {
        setStatus('✓ Row added successfully!')
        setFormData({})
        setTimeout(() => setStatus(''), 3000)
      } else {
        setStatus(`✗ Error: ${result.error}`)
      }
    } catch (error) {
      setStatus(`✗ Error: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsSubmitting(false)
    }
  }

  const currentSchema = selectedTable ? tableSchemas[selectedTable] : []
  const canSubmit =
    selectedTable &&
    currentSchema
      .filter((field) => field.required)
      .every((field) => formData[field.name]?.trim())

  if (!isVisible) return null

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '20px',
        right: '20px',
        width: '320px',
        background: 'rgba(255, 255, 255, 0.98)',
        border: '1px solid rgba(0, 0, 0, 0.12)',
        borderRadius: '12px',
        padding: '18px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.12)',
        zIndex: 9999,
        fontFamily: 'inherit',
        color: 'inherit',
      }}
    >
      <div
        style={{
          fontSize: '15px',
          fontWeight: 600,
          marginBottom: '14px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <span>Seed Test Row</span>
        <button
          onClick={() => setIsVisible(false)}
          style={{
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            fontSize: '18px',
            lineHeight: 1,
            opacity: 0.5,
            padding: 0,
            color: 'inherit',
          }}
          title="Close"
        >
          ×
        </button>
      </div>

      <div style={{ marginBottom: '14px' }}>
        <label
          style={{
            display: 'block',
            fontSize: '13px',
            fontWeight: 500,
            marginBottom: '6px',
            color: 'inherit',
          }}
        >
          Table
        </label>
        <select
          id="seed-table-select"
          value={selectedTable}
          onChange={handleTableChange}
          style={{
            width: '100%',
            padding: '9px 12px',
            border: '1px solid #d4d4d8',
            borderRadius: '6px',
            background: '#fff',
            fontFamily: 'inherit',
            color: 'inherit',
            cursor: 'pointer',
          }}
        >
          <option value="">Select a table...</option>
          <option value="users">users</option>
          <option value="organizations">organizations</option>
          <option value="products">products</option>
          <option value="orders">orders</option>
        </select>
      </div>

      {selectedTable && (
        <div
          id="seed-fields-container"
          style={{
            marginBottom: '14px',
            maxHeight: '320px',
            overflowY: 'auto',
            paddingRight: '4px',
          }}
        >
          {currentSchema.map((field) => (
            <div key={field.name} style={{ marginBottom: '12px' }}>
              <label
                style={{
                  display: 'block',
                  fontSize: '12px',
                  fontWeight: 500,
                  marginBottom: '4px',
                  color: 'inherit',
                }}
              >
                {field.label}
                {field.required && <span style={{ color: '#ef4444' }}> *</span>}
              </label>
              <input
                type={field.type}
                name={field.name}
                value={formData[field.name] || ''}
                onChange={handleInputChange}
                required={field.required}
                style={{
                  width: '100%',
                  padding: '8px 10px',
                  border: '1px solid #d4d4d8',
                  borderRadius: '6px',
                  fontSize: '13px',
                  fontFamily: 'inherit',
                }}
              />
            </div>
          ))}
        </div>
      )}

      <button
        id="seed-add-button"
        onClick={handleSubmit}
        disabled={!canSubmit || isSubmitting}
        style={{
          width: '100%',
          padding: '10px 16px',
          borderRadius: '6px',
          border: 'none',
          background: '#171717',
          color: '#fff',
          fontFamily: 'inherit',
          fontWeight: 500,
          cursor: canSubmit && !isSubmitting ? 'pointer' : 'not-allowed',
          opacity: canSubmit && !isSubmitting ? 1 : 0.4,
          transition: 'opacity 0.2s',
        }}
      >
        {isSubmitting ? 'Adding...' : 'Add Row'}
      </button>

      <div
        id="seed-status"
        style={{
          marginTop: '10px',
          fontSize: '12px',
          textAlign: 'center',
          opacity: 0.7,
          minHeight: '16px',
        }}
      >
        {status}
      </div>
    </div>
  )
}
