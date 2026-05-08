import { NextApiRequest, NextApiResponse } from 'next'
import { z } from 'zod'

import { executeSql } from '@/data/sql/execute-sql-query'

const RequestSchema = z.object({
  projectRef: z.string(),
  table: z.enum(['users', 'organizations', 'products', 'orders']),
  data: z.record(z.string()),
})

const TABLE_SCHEMAS: Record<
  string,
  { columns: string[]; types: Record<string, string> }
> = {
  users: {
    columns: ['name', 'email', 'role'],
    types: { name: 'text', email: 'text', role: 'text' },
  },
  organizations: {
    columns: ['name', 'description', 'owner_id'],
    types: { name: 'text', description: 'text', owner_id: 'integer' },
  },
  products: {
    columns: ['name', 'description', 'price', 'stock'],
    types: { name: 'text', description: 'text', price: 'numeric', stock: 'integer' },
  },
  orders: {
    columns: ['user_id', 'product_id', 'quantity', 'total_amount'],
    types: {
      user_id: 'integer',
      product_id: 'integer',
      quantity: 'integer',
      total_amount: 'numeric',
    },
  },
}

function sanitizeValue(value: string, type: string): string {
  if (!value) return 'NULL'

  switch (type) {
    case 'integer':
    case 'numeric':
      // For numeric types, ensure it's a valid number
      const num = parseFloat(value)
      return isNaN(num) ? 'NULL' : num.toString()
    case 'text':
    default:
      // For text, escape single quotes and wrap in single quotes
      return `'${value.replace(/'/g, "''")}'`
  }
}

function buildInsertSQL(table: string, data: Record<string, string>): string {
  const schema = TABLE_SCHEMAS[table]
  if (!schema) {
    throw new Error(`Unknown table: ${table}`)
  }

  const columns: string[] = []
  const values: string[] = []

  for (const column of schema.columns) {
    if (data[column] !== undefined) {
      columns.push(column)
      values.push(sanitizeValue(data[column], schema.types[column]))
    }
  }

  if (columns.length === 0) {
    throw new Error('No valid columns provided')
  }

  return `INSERT INTO public.${table} (${columns.join(', ')}) VALUES (${values.join(', ')}) RETURNING *;`
}

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    // Validate request body
    const parseResult = RequestSchema.safeParse(req.body)
    if (!parseResult.success) {
      return res.status(400).json({
        error: 'Invalid request',
        details: parseResult.error.errors,
      })
    }

    const { projectRef, table, data } = parseResult.data

    // Build the INSERT SQL
    const sql = buildInsertSQL(table, data)

    // Execute the SQL
    const { result } = await executeSql({
      projectRef,
      connectionString: null,
      sql,
      queryKey: ['seed-row', table],
    })

    return res.status(200).json({
      success: true,
      data: result,
    })
  } catch (error) {
    console.error('Error seeding row:', error)
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Failed to insert row',
    })
  }
}

export default handler
