import type { NextApiRequest, NextApiResponse } from 'next'
import { createProjectSupabaseClient } from '@/lib/project-supabase-client'

interface SeedTestRowRequestBody {
  projectRef: string
  projectApiUrl: string
  table: string
  data: Record<string, string>
}

const handler = async (req: NextApiRequest, res: NextApiResponse) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const { projectRef, projectApiUrl, table, data } = req.body as SeedTestRowRequestBody

    if (!projectRef || !projectApiUrl || !table || !data) {
      return res.status(400).json({ error: 'Missing required fields' })
    }

    // Validate table name to prevent SQL injection
    const allowedTables = ['users', 'organizations', 'products', 'orders']
    if (!allowedTables.includes(table)) {
      return res.status(400).json({ error: 'Invalid table name' })
    }

    // Create Supabase client for the project
    const supabase = await createProjectSupabaseClient(projectRef, projectApiUrl)

    // Insert the data
    const { data: insertedData, error } = await supabase.from(table).insert(data).select().single()

    if (error) {
      console.error('Insert error:', error)
      return res.status(400).json({ error: error.message })
    }

    return res.status(200).json({ success: true, data: insertedData })
  } catch (error) {
    console.error('Seed test row error:', error)
    return res.status(500).json({
      error: error instanceof Error ? error.message : 'Internal server error',
    })
  }
}

export default handler
