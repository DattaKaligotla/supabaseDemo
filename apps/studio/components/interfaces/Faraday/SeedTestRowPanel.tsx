'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/router'

interface TableSchema {
  [tableName: string]: {
    columns: string[]
    types: { [column: string]: string }
  }
}

const TABLE_SCHEMAS: TableSchema = {
  users: {
    columns: ['email', 'name', 'role'],
    types: { email: 'email', name: 'text', role: 'select' },
  },
  organizations: {
    columns: ['name', 'slug', 'plan'],
    types: { name: 'text', slug: 'text', plan: 'select' },
  },
  products: {
    columns: ['name', 'sku', 'price', 'stock'],
    types: { name: 'text', sku: 'text', price: 'number', stock: 'number' },
  },
  orders: {
    columns: ['user_id', 'product_id', 'quantity', 'total', 'status'],
    types: { user_id: 'number', product_id: 'number', quantity: 'number', total: 'number', status: 'select' },
  },
}

const SELECT_OPTIONS: Record<string, Record<string, string[]>> = {
  users: {
    role: ['user', 'admin', 'manager'],
  },
  organizations: {
    plan: ['free', 'pro', 'enterprise'],
  },
  orders: {
    status: ['pending', 'processing', 'shipped', 'delivered', 'cancelled'],
  },
}

export function SeedTestRowPanel() {
  const router = useRouter()
  const { ref: projectRef } = router.query

  const [selectedTable, setSelectedTable] = useState<string>('')
  const [formData, setFormData] = useState<{ [key: string]: string }>({})
  const [isLoading, setIsLoading] = useState(false)
  const [statusMessage, setStatusMessage] = useState('')
  const [showStatus, setShowStatus] = useState(false)

  const handleTableChange = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    const table = e.target.value
    setSelectedTable(table)
    setFormData({})
    setStatusMessage('')
    setShowStatus(false)
  }, [])

  const handleInputChange = useCallback((column: string, value: string) => {
    setFormData((prev) => ({ ...prev, [column]: value }))
  }, [])

  const handleAddRow = useCallback(async () => {
    if (!selectedTable || !projectRef) return

    setIsLoading(true)
    setStatusMessage('')
    setShowStatus(false)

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

      if (response.ok) {
        setStatusMessage('✓ Row added successfully!')
        setShowStatus(true)
        setFormData({})
        setTimeout(() => setShowStatus(false), 3000)
      } else {
        setStatusMessage(`✗ Error: ${result.error || 'Failed to add row'}`)
        setShowStatus(true)
      }
    } catch (error) {
      setStatusMessage(`✗ Error: ${error instanceof Error ? error.message : 'Unknown error'}`)
      setShowStatus(true)
    } finally {
      setIsLoading(false)
    }
  }, [selectedTable, projectRef, formData])

  const isFormValid = selectedTable && Object.keys(formData).length > 0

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
        boxShadow: '0 4px 16px rgba(0, 0, 0, 0.12)',
        font: 'inherit',
        color: 'inherit',
        zIndex: 9999,
      }}
    >
      <div
        style={{
          fontSize: '15px',
          fontWeight: 600,
          marginBottom: '16px',
          color: 'inherit',
        }}
      >
        Seed test row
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
          id="fdy-seed-table-select"
          value={selectedTable}
          onChange={handleTableChange}
          style={{
            width: '100%',
            padding: '8px 12px',
            border: '1px solid #d4d4d8',
            borderRadius: '6px',
            background: '#fff',
            font: 'inherit',
            color: 'inherit',
            cursor: 'pointer',
          }}
        >
          <option value="">Select a table…</option>
          <option value="users">users</option>
          <option value="organizations">organizations</option>
          <option value="products">products</option>
          <option value="orders">orders</option>
        </select>
      </div>

      {selectedTable && TABLE_SCHEMAS[selectedTable] && (
        <div
          id="fdy-seed-fields-container"
          style={{
            marginBottom: '14px',
            display: 'block',
          }}
        >
          {TABLE_SCHEMAS[selectedTable].columns.map((column) => {
            const fieldType = TABLE_SCHEMAS[selectedTable].types[column]
            const isSelect = fieldType === 'select'
            const options = isSelect ? SELECT_OPTIONS[selectedTable]?.[column] || [] : []

            return (
              <div key={column} style={{ marginBottom: '10px' }}>
                <label
                  style={{
                    display: 'block',
                    fontSize: '12px',
                    fontWeight: 500,
                    marginBottom: '4px',
                    color: 'inherit',
                  }}
                >
                  {column.replace(/_/g, ' ')}
                </label>
                {isSelect ? (
                  <select
                    value={formData[column] || ''}
                    onChange={(e) => handleInputChange(column, e.target.value)}
                    style={{
                      width: '100%',
                      padding: '6px 10px',
                      border: '1px solid #d4d4d8',
                      borderRadius: '4px',
                      background: '#fff',
                      font: 'inherit',
                      fontSize: '12px',
                      color: 'inherit',
                    }}
                  >
                    <option value="">Select {column.replace(/_/g, ' ')}</option>
                    {options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type={fieldType === 'number' ? 'number' : fieldType === 'email' ? 'email' : 'text'}
                    value={formData[column] || ''}
                    onChange={(e) => handleInputChange(column, e.target.value)}
                    placeholder={`Enter ${column.replace(/_/g, ' ')}`}
                    step={fieldType === 'number' && (column === 'price' || column === 'total') ? '0.01' : undefined}
                    style={{
                      width: '100%',
                      padding: '6px 10px',
                      border: '1px solid #d4d4d8',
                      borderRadius: '4px',
                      background: '#fff',
                      font: 'inherit',
                      fontSize: '12px',
                      color: 'inherit',
                    }}
                  />
                )}
              </div>
            )
          })}
        </div>
      )}

      <button
        id="fdy-seed-add-btn"
        disabled={!isFormValid || isLoading}
        onClick={handleAddRow}
        style={{
          width: '100%',
          padding: '10px 16px',
          background: '#171717',
          color: '#fff',
          border: 'none',
          borderRadius: '6px',
          font: 'inherit',
          fontWeight: 500,
          cursor: isFormValid && !isLoading ? 'pointer' : 'not-allowed',
          opacity: isFormValid && !isLoading ? 1 : 0.4,
          transition: 'opacity 0.2s',
        }}
      >
        {isLoading ? 'Adding...' : 'Add row'}
      </button>

      {showStatus && (
        <div
          id="fdy-seed-status"
          style={{
            marginTop: '10px',
            fontSize: '12px',
            color: statusMessage.startsWith('✓') ? '#22c55e' : '#ef4444',
            display: 'block',
          }}
        >
          {statusMessage}
        </div>
      )}
    </div>
  )
}
