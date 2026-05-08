export type Json = string | number | boolean | null | { [key: string]: Json } | Json[]

export interface Database {
  public: {
    Tables: {
      todos: {
        Row: {
          id: number
          inserted_at: string
          is_complete: boolean | null
          task: string | null
          user_id: string
        }
        Insert: {
          id?: number
          inserted_at?: string
          is_complete?: boolean | null
          task?: string | null
          user_id: string
        }
        Update: {
          id?: number
          inserted_at?: string
          is_complete?: boolean | null
          task?: string | null
          user_id?: string
        }
      }
      users: {
        Row: {
          id: number
          name: string
          email: string
          role: string | null
          created_at: string
        }
        Insert: {
          id?: number
          name: string
          email: string
          role?: string | null
          created_at?: string
        }
        Update: {
          id?: number
          name?: string
          email?: string
          role?: string | null
          created_at?: string
        }
      }
      organizations: {
        Row: {
          id: number
          name: string
          industry: string | null
          employee_count: number | null
          website: string | null
          created_at: string
        }
        Insert: {
          id?: number
          name: string
          industry?: string | null
          employee_count?: number | null
          website?: string | null
          created_at?: string
        }
        Update: {
          id?: number
          name?: string
          industry?: string | null
          employee_count?: number | null
          website?: string | null
          created_at?: string
        }
      }
      products: {
        Row: {
          id: number
          name: string
          description: string | null
          price: number | null
          category: string | null
          stock_quantity: number | null
          created_at: string
        }
        Insert: {
          id?: number
          name: string
          description?: string | null
          price?: number | null
          category?: string | null
          stock_quantity?: number | null
          created_at?: string
        }
        Update: {
          id?: number
          name?: string
          description?: string | null
          price?: number | null
          category?: string | null
          stock_quantity?: number | null
          created_at?: string
        }
      }
      orders: {
        Row: {
          id: number
          user_id: number | null
          product_id: number | null
          quantity: number
          total_amount: number | null
          status: string | null
          created_at: string
        }
        Insert: {
          id?: number
          user_id?: number | null
          product_id?: number | null
          quantity?: number
          total_amount?: number | null
          status?: string | null
          created_at?: string
        }
        Update: {
          id?: number
          user_id?: number | null
          product_id?: number | null
          quantity?: number
          total_amount?: number | null
          status?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
