import { createClient } from '@supabase/supabase-js'
import type { NextApiRequest, NextApiResponse } from 'next'
import z from 'zod'

// Schema definition for each table
const TABLE_SCHEMAS = {
  users: {
    name: z.string().min(1),
    email: z.string().email(),
    role: z.string().optional(),
  },
  organizations: {
    name: z.string().min(1),
    slug: z.string().min(1),
    description: z.string().optional(),
  },
  products: {
    name: z.string().min(1),
    price: z.number().positive(),
    description: z.string().optional(),
    sku: z.string().optional(),
  },
  orders: {
    user_id: z.number().int().positive(),
    product_id: z.number().int().positive(),
    quantity: z.number().int().positive(),
    status: z.string().optional(),
  },
} as const

const SeedTestRowSchema = z.object({
  table: z.enum(['users', 'organizations', 'products', 'orders']),
  data: z.record(z.any()),
})

async function handlePost(req: NextApiRequest, res: NextApiResponse) {
  const parseResult = SeedTestRowSchema.safeParse(req.body)
  if (!parseResult.success) {
    return res.status(400).json({ error: { message: 'Invalid request body', details: parseResult.error } })
  }

  const { table, data } = parseResult.data

  // Validate the data against the table schema
  const tableSchema = TABLE_SCHEMAS[table]
  const schemaValidation = z.object(tableSchema).safeParse(data)

  if (!schemaValidation.success) {
    return res.status(400).json({
      error: {
        message: 'Invalid data for table',
        details: schemaValidation.error
      }
    })
  }

  // Create Supabase client - this connects to the user's project
  const supabaseUrl = process.env.SUPABASE_PUBLIC_URL || process.env.SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_KEY

  if (!supabaseUrl || !supabaseKey) {
    return res.status(500).json({
      error: { message: 'Supabase configuration not found' }
    })
  }

  const supabase = createClient(supabaseUrl, supabaseKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })

  // Insert the row
  const { data: insertedData, error } = await supabase
    .from(table)
    .insert(schemaValidation.data)
    .select()
    .single()

  if (error) {
    console.error('Failed to insert row', error)
    return res.status(500).json({
      error: {
        message: 'Failed to insert row',
        details: error
      }
    })
  }

  return res.status(200).json({ data: insertedData })
}

async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req

  switch (method) {
    case 'POST':
      return handlePost(req, res)
    case 'GET':
      // Return table schemas for the frontend
      const schemas = Object.entries(TABLE_SCHEMAS).reduce((acc, [table, schema]) => {
        acc[table] = Object.keys(schema)
        return acc
      }, {} as Record<string, string[]>)
      return res.status(200).json({ schemas })
    default:
      res.setHeader('Allow', ['POST', 'GET'])
      res.status(405).json({
        error: { message: `Method ${method} Not Allowed` },
      })
  }
}

export default handler
