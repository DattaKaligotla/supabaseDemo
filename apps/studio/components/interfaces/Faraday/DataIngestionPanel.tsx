'use client'

import { useCallback, useState } from 'react'
import { useRouter } from 'next/router'

interface TableInfo {
  name: string
  columns: number
  description: string
  status: 'Active' | 'Inactive'
}

const TABLES: TableInfo[] = [
  {
    name: 'orders',
    columns: 8,
    description: 'Order transactions',
    status: 'Active',
  },
  {
    name: 'organizations',
    columns: 7,
    description: 'Company data',
    status: 'Active',
  },
  {
    name: 'products',
    columns: 8,
    description: 'Product catalog',
    status: 'Active',
  },
  {
    name: 'users',
    columns: 8,
    description: 'User accounts',
    status: 'Active',
  },
]

export function DataIngestionPanel() {
  const router = useRouter()
  const { ref: projectRef } = router.query

  const [selectedTables, setSelectedTables] = useState<string[]>(
    TABLES.map((t) => t.name)
  )
  const [destination, setDestination] = useState('data-warehouse')
  const [schedule, setSchedule] = useState('realtime')
  const [isIngesting, setIsIngesting] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [lastSync, setLastSync] = useState<Date | null>(null)

  const handleTableToggle = useCallback((tableName: string) => {
    setSelectedTables((prev) =>
      prev.includes(tableName)
        ? prev.filter((t) => t !== tableName)
        : [...prev, tableName]
    )
  }, [])

  const handleStartIngestion = useCallback(async () => {
    if (!projectRef || selectedTables.length === 0) return

    setIsIngesting(true)
    setStatusMessage(null)

    try {
      const response = await fetch('/api/ingest-tables', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectRef,
          tables: selectedTables,
          destination,
          schedule,
        }),
      })

      const result = await response.json()

      if (response.ok) {
        setStatusMessage('✓ Ingestion started successfully!')
        setLastSync(new Date())
        setTimeout(() => setStatusMessage(null), 5000)
      } else {
        setStatusMessage(`✗ Error: ${result.error || 'Failed to start ingestion'}`)
      }
    } catch (error) {
      setStatusMessage(`✗ Error: ${error instanceof Error ? error.message : 'Unknown error'}`)
    } finally {
      setIsIngesting(false)
    }
  }, [projectRef, selectedTables, destination, schedule])

  const formatLastSync = useCallback(() => {
    if (!lastSync) return 'Never'
    const now = new Date()
    const diffMs = now.getTime() - lastSync.getTime()
    const diffMins = Math.floor(diffMs / 60000)

    if (diffMins < 1) return 'Just now'
    if (diffMins === 1) return '1 minute ago'
    if (diffMins < 60) return `${diffMins} minutes ago`

    const diffHours = Math.floor(diffMins / 60)
    if (diffHours === 1) return '1 hour ago'
    return `${diffHours} hours ago`
  }, [lastSync])

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        width: '340px',
        maxHeight: '480px',
        background: 'rgba(255,255,255,0.98)',
        border: '1px solid rgba(0,0,0,0.12)',
        borderRadius: '10px',
        padding: '18px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
        overflowY: 'auto',
        font: 'inherit',
        color: 'inherit',
        zIndex: 1000,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px',
        }}
      >
        <h3
          style={{
            margin: 0,
            fontSize: '15px',
            fontWeight: 600,
            color: 'inherit',
          }}
        >
          Data Ingestion Panel
        </h3>
        <div
          style={{
            width: '8px',
            height: '8px',
            background: '#22c55e',
            borderRadius: '50%',
            boxShadow: '0 0 8px rgba(34, 197, 94, 0.4)',
          }}
        />
      </div>

      <div
        style={{
          marginBottom: '16px',
          padding: '12px',
          background: 'rgba(34, 197, 94, 0.08)',
          borderLeft: '3px solid #22c55e',
          borderRadius: '4px',
        }}
      >
        <div style={{ fontSize: '12px', fontWeight: 500, marginBottom: '4px' }}>
          Ready to ingest
        </div>
        <div style={{ fontSize: '11px', opacity: 0.7 }}>
          {TABLES.length} tables detected in schema
        </div>
      </div>

      <div style={{ marginBottom: '16px' }}>
        <div
          style={{
            fontSize: '13px',
            fontWeight: 500,
            marginBottom: '10px',
            opacity: 0.85,
          }}
        >
          Tables to ingest:
        </div>

        {TABLES.map((table) => (
          <div
            key={table.name}
            style={{
              display: 'flex',
              alignItems: 'center',
              padding: '10px',
              marginBottom: '8px',
              border: '1px solid rgba(0,0,0,0.1)',
              borderRadius: '6px',
              background: 'rgba(0,0,0,0.02)',
            }}
          >
            <input
              type="checkbox"
              checked={selectedTables.includes(table.name)}
              onChange={() => handleTableToggle(table.name)}
              style={{
                marginRight: '10px',
                width: '16px',
                height: '16px',
                cursor: 'pointer',
              }}
            />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '13px', fontWeight: 500 }}>{table.name}</div>
              <div style={{ fontSize: '11px', opacity: 0.6 }}>
                {table.columns} columns • {table.description}
              </div>
            </div>
            <div
              style={{
                fontSize: '11px',
                padding: '2px 8px',
                borderRadius: '999px',
                border: '1px solid rgba(0,0,0,0.15)',
                background: 'rgba(0,0,0,0.04)',
              }}
            >
              {table.status}
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginBottom: '16px' }}>
        <label
          style={{
            display: 'block',
            fontSize: '13px',
            fontWeight: 500,
            marginBottom: '6px',
          }}
        >
          Storage destination
        </label>
        <select
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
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
          <option value="data-warehouse">Data Warehouse (Primary)</option>
          <option value="analytics-db">Analytics Database</option>
          <option value="archive">Archive Storage</option>
          <option value="s3">External S3 Bucket</option>
        </select>
      </div>

      <div style={{ marginBottom: '18px' }}>
        <label
          style={{
            display: 'block',
            fontSize: '13px',
            fontWeight: 500,
            marginBottom: '6px',
          }}
        >
          Ingestion schedule
        </label>
        <select
          value={schedule}
          onChange={(e) => setSchedule(e.target.value)}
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
          <option value="realtime">Real-time (streaming)</option>
          <option value="5min">Every 5 minutes</option>
          <option value="hourly">Hourly</option>
          <option value="daily">Daily at midnight</option>
        </select>
      </div>

      <button
        onClick={handleStartIngestion}
        disabled={isIngesting || selectedTables.length === 0}
        style={{
          width: '100%',
          padding: '10px 16px',
          background: '#171717',
          color: '#fff',
          border: 'none',
          borderRadius: '6px',
          font: 'inherit',
          fontWeight: 500,
          cursor: isIngesting || selectedTables.length === 0 ? 'not-allowed' : 'pointer',
          fontSize: '14px',
          marginBottom: '8px',
          opacity: isIngesting || selectedTables.length === 0 ? 0.5 : 1,
        }}
      >
        {isIngesting ? 'Starting Ingestion...' : 'Start Ingestion'}
      </button>

      {statusMessage && (
        <div
          style={{
            marginTop: '8px',
            padding: '8px',
            fontSize: '12px',
            borderRadius: '4px',
            background: statusMessage.startsWith('✓')
              ? 'rgba(34, 197, 94, 0.1)'
              : 'rgba(239, 68, 68, 0.1)',
            color: statusMessage.startsWith('✓') ? '#22c55e' : '#ef4444',
          }}
        >
          {statusMessage}
        </div>
      )}

      <div
        style={{
          textAlign: 'center',
          fontSize: '11px',
          opacity: 0.6,
          marginTop: '12px',
        }}
      >
        Last sync: {formatLastSync()} • Estimated time: ~2 min
      </div>
    </div>
  )
}
