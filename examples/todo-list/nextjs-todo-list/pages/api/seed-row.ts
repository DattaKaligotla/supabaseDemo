import type { NextApiRequest, NextApiResponse } from 'next'
import { supabase } from '@/lib/initSupabase'

type TableName = 'users' | 'organizations' | 'products' | 'orders'

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { table, data } = req.body as { table: TableName; data: Record<string, any> }

    if (!table || !data) {
      return res.status(400).json({ error: 'Missing table or data' })
    }

    // Validate table name
    const validTables: TableName[] = ['users', 'organizations', 'products', 'orders']
    if (!validTables.includes(table)) {
      return res.status(400).json({ error: 'Invalid table name' })
    }

    // Process the data - convert empty strings to null and parse numbers
    const processedData: Record<string, any> = {}

    for (const [key, value] of Object.entries(data)) {
      // Skip id and created_at fields as they're auto-generated
      if (key === 'id' || key === 'created_at') {
        continue
      }

      // Convert empty strings to null
      if (value === '') {
        processedData[key] = null
        continue
      }

      // Try to parse numbers for numeric fields
      if (
        ['price', 'total_amount', 'employee_count', 'stock_quantity', 'quantity', 'user_id', 'product_id'].includes(
          key
        )
      ) {
        const numValue = parseFloat(value)
        processedData[key] = isNaN(numValue) ? null : numValue
      } else {
        processedData[key] = value
      }
    }

    // Insert the row
    const { data: insertedData, error } = await supabase.from(table).insert(processedData).select()

    if (error) {
      console.error('Supabase error:', error)
      return res.status(500).json({ error: error.message })
    }

    return res.status(200).json({ success: true, data: insertedData })
  } catch (error) {
    console.error('Server error:', error)
    return res.status(500).json({ error: 'Internal server error' })
  }
}
