export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      agent_chat_messages: {
        Row: {
          content: string
          created_at: string
          id: string
          role: string
          session_id: string
          tool_trace: Json
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          role: string
          session_id: string
          tool_trace?: Json
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          role?: string
          session_id?: string
          tool_trace?: Json
        }
        Relationships: [
          {
            foreignKeyName: "agent_chat_messages_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "agent_chat_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_chat_sessions: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          phone_number: string
          title: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          phone_number: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          phone_number?: string
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      artisan_payouts: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          id: string
          mode: string
          notes: string | null
          paid_on: string
          payee: string
          reference: string | null
          updated_at: string
          village_id: string | null
          visit_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          id?: string
          mode?: string
          notes?: string | null
          paid_on?: string
          payee: string
          reference?: string | null
          updated_at?: string
          village_id?: string | null
          visit_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          id?: string
          mode?: string
          notes?: string | null
          paid_on?: string
          payee?: string
          reference?: string | null
          updated_at?: string
          village_id?: string | null
          visit_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "artisan_payouts_village_id_fkey"
            columns: ["village_id"]
            isOneToOne: false
            referencedRelation: "villages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "artisan_payouts_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      expenses: {
        Row: {
          amount: number
          category: string
          created_at: string
          created_by: string | null
          description: string
          expense_date: string
          id: string
          mode: string
          notes: string | null
          paid_to: string | null
          receipt_path: string | null
          reference: string | null
          updated_at: string
          village_id: string | null
          visit_id: string | null
        }
        Insert: {
          amount: number
          category: string
          created_at?: string
          created_by?: string | null
          description: string
          expense_date?: string
          id?: string
          mode?: string
          notes?: string | null
          paid_to?: string | null
          receipt_path?: string | null
          reference?: string | null
          updated_at?: string
          village_id?: string | null
          visit_id?: string | null
        }
        Update: {
          amount?: number
          category?: string
          created_at?: string
          created_by?: string | null
          description?: string
          expense_date?: string
          id?: string
          mode?: string
          notes?: string | null
          paid_to?: string | null
          receipt_path?: string | null
          reference?: string | null
          updated_at?: string
          village_id?: string | null
          visit_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expenses_village_id_fkey"
            columns: ["village_id"]
            isOneToOne: false
            referencedRelation: "villages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      experiences: {
        Row: {
          capacity: number | null
          category: string | null
          created_at: string
          created_by: string | null
          description: string | null
          duration_min: number | null
          featured: boolean
          id: string
          is_active: boolean
          itinerary: Json
          name: string
          seasonal: string | null
          updated_at: string
          village_id: string
        }
        Insert: {
          capacity?: number | null
          category?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          duration_min?: number | null
          featured?: boolean
          id?: string
          is_active?: boolean
          itinerary?: Json
          name: string
          seasonal?: string | null
          updated_at?: string
          village_id: string
        }
        Update: {
          capacity?: number | null
          category?: string | null
          created_at?: string
          created_by?: string | null
          description?: string | null
          duration_min?: number | null
          featured?: boolean
          id?: string
          is_active?: boolean
          itinerary?: Json
          name?: string
          seasonal?: string | null
          updated_at?: string
          village_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "experiences_village_id_fkey"
            columns: ["village_id"]
            isOneToOne: false
            referencedRelation: "villages"
            referencedColumns: ["id"]
          },
        ]
      }
      facilitators: {
        Row: {
          created_at: string
          created_by: string | null
          email: string | null
          id: string
          is_active: boolean
          name: string
          phone: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          is_active?: boolean
          name: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          email?: string | null
          id?: string
          is_active?: boolean
          name?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      form_answers: {
        Row: {
          created_at: string
          field_id: string
          field_snapshot: Json
          id: string
          submission_id: string
          updated_at: string
          value: Json
        }
        Insert: {
          created_at?: string
          field_id: string
          field_snapshot: Json
          id?: string
          submission_id: string
          updated_at?: string
          value?: Json
        }
        Update: {
          created_at?: string
          field_id?: string
          field_snapshot?: Json
          id?: string
          submission_id?: string
          updated_at?: string
          value?: Json
        }
        Relationships: [
          {
            foreignKeyName: "form_answers_field_id_fkey"
            columns: ["field_id"]
            isOneToOne: false
            referencedRelation: "form_fields"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "form_answers_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "form_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      form_fields: {
        Row: {
          config: Json
          created_at: string
          deleted_at: string | null
          description: string | null
          form_id: string
          id: string
          label: string | null
          logic: Json
          placeholder: string | null
          position: number
          required: boolean
          type: Database["public"]["Enums"]["form_field_type"]
          updated_at: string
          validation: Json
        }
        Insert: {
          config?: Json
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          form_id: string
          id?: string
          label?: string | null
          logic?: Json
          placeholder?: string | null
          position: number
          required?: boolean
          type: Database["public"]["Enums"]["form_field_type"]
          updated_at?: string
          validation?: Json
        }
        Update: {
          config?: Json
          created_at?: string
          deleted_at?: string | null
          description?: string | null
          form_id?: string
          id?: string
          label?: string | null
          logic?: Json
          placeholder?: string | null
          position?: number
          required?: boolean
          type?: Database["public"]["Enums"]["form_field_type"]
          updated_at?: string
          validation?: Json
        }
        Relationships: [
          {
            foreignKeyName: "form_fields_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "forms"
            referencedColumns: ["id"]
          },
        ]
      }
      form_lead_mappings: {
        Row: {
          attribute_map: Json
          created_at: string
          enabled: boolean
          form_id: string
          list_ids: string[]
          name_field_id: string | null
          phone_field_id: string | null
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          attribute_map?: Json
          created_at?: string
          enabled?: boolean
          form_id: string
          list_ids?: string[]
          name_field_id?: string | null
          phone_field_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          attribute_map?: Json
          created_at?: string
          enabled?: boolean
          form_id?: string
          list_ids?: string[]
          name_field_id?: string | null
          phone_field_id?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "form_lead_mappings_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: true
            referencedRelation: "forms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "form_lead_mappings_name_field_id_fkey"
            columns: ["name_field_id"]
            isOneToOne: false
            referencedRelation: "form_fields"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "form_lead_mappings_phone_field_id_fkey"
            columns: ["phone_field_id"]
            isOneToOne: false
            referencedRelation: "form_fields"
            referencedColumns: ["id"]
          },
        ]
      }
      form_submissions: {
        Row: {
          completed_at: string | null
          created_at: string
          form_id: string
          id: string
          is_guest_feedback: boolean
          metadata: Json
          status: Database["public"]["Enums"]["submission_status"]
          submitter_token: string
          updated_at: string
          visit_guest_id: string | null
          visit_id: string | null
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          form_id: string
          id?: string
          is_guest_feedback?: boolean
          metadata?: Json
          status?: Database["public"]["Enums"]["submission_status"]
          submitter_token: string
          updated_at?: string
          visit_guest_id?: string | null
          visit_id?: string | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          form_id?: string
          id?: string
          is_guest_feedback?: boolean
          metadata?: Json
          status?: Database["public"]["Enums"]["submission_status"]
          submitter_token?: string
          updated_at?: string
          visit_guest_id?: string | null
          visit_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "form_submissions_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "forms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "form_submissions_visit_guest_id_fkey"
            columns: ["visit_guest_id"]
            isOneToOne: false
            referencedRelation: "visit_guests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "form_submissions_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      forms: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          settings: Json
          share_token: string
          slug: string
          status: Database["public"]["Enums"]["form_status"]
          title: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          settings?: Json
          share_token?: string
          slug?: string
          status?: Database["public"]["Enums"]["form_status"]
          title?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          settings?: Json
          share_token?: string
          slug?: string
          status?: Database["public"]["Enums"]["form_status"]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      inbox_settings: {
        Row: {
          auto_reply_enabled: boolean
          id: boolean
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          auto_reply_enabled?: boolean
          id?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          auto_reply_enabled?: boolean
          id?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      invoice_settings: {
        Row: {
          bank_account_name: string | null
          bank_account_number: string | null
          bank_address: string | null
          bank_ifsc: string | null
          bank_name: string | null
          default_payment_terms: string | null
          footer_note: string | null
          id: boolean
          number_prefix: string
          seller_address: string
          seller_gstin: string | null
          seller_name: string
          seller_phone: string | null
          seller_state_code: string | null
          seller_state_name: string | null
          updated_at: string
          updated_by: string | null
          upi_qr_path: string | null
        }
        Insert: {
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_address?: string | null
          bank_ifsc?: string | null
          bank_name?: string | null
          default_payment_terms?: string | null
          footer_note?: string | null
          id?: boolean
          number_prefix?: string
          seller_address?: string
          seller_gstin?: string | null
          seller_name?: string
          seller_phone?: string | null
          seller_state_code?: string | null
          seller_state_name?: string | null
          updated_at?: string
          updated_by?: string | null
          upi_qr_path?: string | null
        }
        Update: {
          bank_account_name?: string | null
          bank_account_number?: string | null
          bank_address?: string | null
          bank_ifsc?: string | null
          bank_name?: string | null
          default_payment_terms?: string | null
          footer_note?: string | null
          id?: boolean
          number_prefix?: string
          seller_address?: string
          seller_gstin?: string | null
          seller_name?: string
          seller_phone?: string | null
          seller_state_code?: string | null
          seller_state_name?: string | null
          updated_at?: string
          updated_by?: string | null
          upi_qr_path?: string | null
        }
        Relationships: []
      }
      invoice_terms: {
        Row: {
          body: string
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          is_default: boolean
          position: number
          title: string
          updated_at: string
        }
        Insert: {
          body: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          position?: number
          title: string
          updated_at?: string
        }
        Update: {
          body?: string
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          position?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      knowledge_base_articles: {
        Row: {
          category: string
          content: string
          created_at: string
          created_by: string | null
          id: string
          metadata: Json
          search_vector: unknown
          tags: string[]
          title: string
          updated_at: string
        }
        Insert: {
          category?: string
          content: string
          created_at?: string
          created_by?: string | null
          id?: string
          metadata?: Json
          search_vector?: unknown
          tags?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          created_by?: string | null
          id?: string
          metadata?: Json
          search_vector?: unknown
          tags?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      lead_attributes: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          key: string
          label: string
          options: string[]
          type: Database["public"]["Enums"]["lead_attribute_type"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          key: string
          label: string
          options?: string[]
          type?: Database["public"]["Enums"]["lead_attribute_type"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          key?: string
          label?: string
          options?: string[]
          type?: Database["public"]["Enums"]["lead_attribute_type"]
          updated_at?: string
        }
        Relationships: []
      }
      lead_list_members: {
        Row: {
          added_at: string
          lead_id: string
          list_id: string
        }
        Insert: {
          added_at?: string
          lead_id: string
          list_id: string
        }
        Update: {
          added_at?: string
          lead_id?: string
          list_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_list_members_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_list_members_list_id_fkey"
            columns: ["list_id"]
            isOneToOne: false
            referencedRelation: "lead_lists"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_lists: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          name: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      lead_memories: {
        Row: {
          content: string
          created_at: string
          created_by: string | null
          id: string
          lead_id: string
          source: string
          updated_at: string
        }
        Insert: {
          content: string
          created_at?: string
          created_by?: string | null
          id?: string
          lead_id: string
          source: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          created_by?: string | null
          id?: string
          lead_id?: string
          source?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_memories_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          attributes: Json
          created_at: string
          id: string
          name: string | null
          phone: string
          phone_normalized: string | null
          source: string
          updated_at: string
          whatsapp_opt_out: boolean
        }
        Insert: {
          attributes?: Json
          created_at?: string
          id?: string
          name?: string | null
          phone: string
          phone_normalized?: string | null
          source?: string
          updated_at?: string
          whatsapp_opt_out?: boolean
        }
        Update: {
          attributes?: Json
          created_at?: string
          id?: string
          name?: string | null
          phone?: string
          phone_normalized?: string | null
          source?: string
          updated_at?: string
          whatsapp_opt_out?: boolean
        }
        Relationships: []
      }
      message_rule_set_items: {
        Row: {
          anchor: string
          created_at: string
          enabled: boolean
          id: string
          name: string
          offset_minutes: number
          recipients: string
          rule_set_id: string
          template_language: string
          template_name: string
          updated_at: string
        }
        Insert: {
          anchor: string
          created_at?: string
          enabled?: boolean
          id?: string
          name: string
          offset_minutes?: number
          recipients?: string
          rule_set_id: string
          template_language?: string
          template_name: string
          updated_at?: string
        }
        Update: {
          anchor?: string
          created_at?: string
          enabled?: boolean
          id?: string
          name?: string
          offset_minutes?: number
          recipients?: string
          rule_set_id?: string
          template_language?: string
          template_name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "message_rule_set_items_rule_set_id_fkey"
            columns: ["rule_set_id"]
            isOneToOne: false
            referencedRelation: "message_rule_sets"
            referencedColumns: ["id"]
          },
        ]
      }
      message_rule_sets: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
          visit_type: string | null
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
          visit_type?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
          visit_type?: string | null
        }
        Relationships: []
      }
      openai_api_keys: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          key_hint: string
          label: string
          vault_secret_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          key_hint: string
          label: string
          vault_secret_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          key_hint?: string
          label?: string
          vault_secret_id?: string
        }
        Relationships: []
      }
      partners: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          name: string
          notes: string | null
          partner_type: string | null
          sector: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          partner_type?: string | null
          sector: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          partner_type?: string | null
          sector?: string
          updated_at?: string
        }
        Relationships: []
      }
      proforma_invoice_items: {
        Row: {
          created_at: string
          description: string
          details: string | null
          discount_label: string | null
          discount_rate: number
          gst_rate: number
          id: string
          invoice_id: string
          position: number
          quantity: number
          rate: number
          sac_code: string | null
          service_id: string | null
        }
        Insert: {
          created_at?: string
          description: string
          details?: string | null
          discount_label?: string | null
          discount_rate?: number
          gst_rate: number
          id?: string
          invoice_id: string
          position: number
          quantity: number
          rate: number
          sac_code?: string | null
          service_id?: string | null
        }
        Update: {
          created_at?: string
          description?: string
          details?: string | null
          discount_label?: string | null
          discount_rate?: number
          gst_rate?: number
          id?: string
          invoice_id?: string
          position?: number
          quantity?: number
          rate?: number
          sac_code?: string | null
          service_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proforma_invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "proforma_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "proforma_invoice_items_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      proforma_invoices: {
        Row: {
          billing_address: string | null
          billing_gstin: string | null
          billing_name: string
          created_at: string
          created_by: string | null
          discount_total: number
          free_guides: number
          grand_total: number
          gst_total: number
          guests: number
          guides: number
          id: string
          is_external: boolean
          notes: string | null
          payment_terms: string | null
          pdf_path: string | null
          pi_date: string
          pi_number: string
          status: string
          subtotal: number
          taxable_total: number
          terms: Json
          updated_at: string
          visit_id: string | null
        }
        Insert: {
          billing_address?: string | null
          billing_gstin?: string | null
          billing_name: string
          created_at?: string
          created_by?: string | null
          discount_total?: number
          free_guides?: number
          grand_total?: number
          gst_total?: number
          guests?: number
          guides?: number
          id?: string
          is_external?: boolean
          notes?: string | null
          payment_terms?: string | null
          pdf_path?: string | null
          pi_date?: string
          pi_number: string
          status?: string
          subtotal?: number
          taxable_total?: number
          terms?: Json
          updated_at?: string
          visit_id?: string | null
        }
        Update: {
          billing_address?: string | null
          billing_gstin?: string | null
          billing_name?: string
          created_at?: string
          created_by?: string | null
          discount_total?: number
          free_guides?: number
          grand_total?: number
          gst_total?: number
          guests?: number
          guides?: number
          id?: string
          is_external?: boolean
          notes?: string | null
          payment_terms?: string | null
          pdf_path?: string | null
          pi_date?: string
          pi_number?: string
          status?: string
          subtotal?: number
          taxable_total?: number
          terms?: Json
          updated_at?: string
          visit_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proforma_invoices_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      reviews: {
        Row: {
          created_at: string
          dedupe_key: string
          fetched_at: string
          id: string
          rating: number | null
          review_text: string
          reviewed_at: string | null
          reviewer_avatar_url: string | null
          reviewer_name: string
          source: string
          source_url: string | null
        }
        Insert: {
          created_at?: string
          dedupe_key: string
          fetched_at?: string
          id?: string
          rating?: number | null
          review_text: string
          reviewed_at?: string | null
          reviewer_avatar_url?: string | null
          reviewer_name: string
          source: string
          source_url?: string | null
        }
        Update: {
          created_at?: string
          dedupe_key?: string
          fetched_at?: string
          id?: string
          rating?: number | null
          review_text?: string
          reviewed_at?: string | null
          reviewer_avatar_url?: string | null
          reviewer_name?: string
          source?: string
          source_url?: string | null
        }
        Relationships: []
      }
      scheduled_whatsapp_sends: {
        Row: {
          attempts: number
          claimed_at: string | null
          created_at: string
          error_class: string | null
          expires_at: string | null
          id: string
          last_error: string | null
          params_sent: Json | null
          platform_message_id: string | null
          rule_id: string
          run_at: string
          send_started_at: string | null
          sent_at: string | null
          status: string
          updated_at: string
          visit_guest_id: string
          visit_id: string
          zernio_conversation_id: string | null
        }
        Insert: {
          attempts?: number
          claimed_at?: string | null
          created_at?: string
          error_class?: string | null
          expires_at?: string | null
          id?: string
          last_error?: string | null
          params_sent?: Json | null
          platform_message_id?: string | null
          rule_id: string
          run_at: string
          send_started_at?: string | null
          sent_at?: string | null
          status?: string
          updated_at?: string
          visit_guest_id: string
          visit_id: string
          zernio_conversation_id?: string | null
        }
        Update: {
          attempts?: number
          claimed_at?: string | null
          created_at?: string
          error_class?: string | null
          expires_at?: string | null
          id?: string
          last_error?: string | null
          params_sent?: Json | null
          platform_message_id?: string | null
          rule_id?: string
          run_at?: string
          send_started_at?: string | null
          sent_at?: string | null
          status?: string
          updated_at?: string
          visit_guest_id?: string
          visit_id?: string
          zernio_conversation_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "scheduled_whatsapp_sends_rule_id_fkey"
            columns: ["rule_id"]
            isOneToOne: false
            referencedRelation: "visit_message_rules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_whatsapp_sends_visit_guest_id_fkey"
            columns: ["visit_guest_id"]
            isOneToOne: false
            referencedRelation: "visit_guests"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "scheduled_whatsapp_sends_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      service_slabs: {
        Row: {
          created_at: string
          discount_type: string
          discount_value: number
          free_guides: number
          id: string
          max_headcount: number
          min_headcount: number
          service_id: string
        }
        Insert: {
          created_at?: string
          discount_type?: string
          discount_value?: number
          free_guides?: number
          id?: string
          max_headcount: number
          min_headcount: number
          service_id: string
        }
        Update: {
          created_at?: string
          discount_type?: string
          discount_value?: number
          free_guides?: number
          id?: string
          max_headcount?: number
          min_headcount?: number
          service_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_slabs_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
        ]
      }
      service_villages: {
        Row: {
          created_at: string
          service_id: string
          village_id: string
        }
        Insert: {
          created_at?: string
          service_id: string
          village_id: string
        }
        Update: {
          created_at?: string
          service_id?: string
          village_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_villages_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "services"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_villages_village_id_fkey"
            columns: ["village_id"]
            isOneToOne: false
            referencedRelation: "villages"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          base_rate: number
          created_at: string
          created_by: string | null
          custom_pricing_above: number
          description: string | null
          extra_guide_rate: number | null
          gst_rate: number
          id: string
          is_active: boolean
          name: string
          pricing_unit: string
          program_categories: string[]
          sac_code: string | null
          updated_at: string
          visitor_categories: string[]
        }
        Insert: {
          base_rate: number
          created_at?: string
          created_by?: string | null
          custom_pricing_above?: number
          description?: string | null
          extra_guide_rate?: number | null
          gst_rate?: number
          id?: string
          is_active?: boolean
          name: string
          pricing_unit?: string
          program_categories?: string[]
          sac_code?: string | null
          updated_at?: string
          visitor_categories?: string[]
        }
        Update: {
          base_rate?: number
          created_at?: string
          created_by?: string | null
          custom_pricing_above?: number
          description?: string | null
          extra_guide_rate?: number | null
          gst_rate?: number
          id?: string
          is_active?: boolean
          name?: string
          pricing_unit?: string
          program_categories?: string[]
          sac_code?: string | null
          updated_at?: string
          visitor_categories?: string[]
        }
        Relationships: []
      }
      tax_invoices: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          id: string
          invoice_date: string
          invoice_number: string
          mode: string
          notes: string | null
          pdf_path: string | null
          proforma_invoice_id: string | null
          reference: string | null
          updated_at: string
          visit_id: string
        }
        Insert: {
          amount: number
          created_at?: string
          created_by?: string | null
          id?: string
          invoice_date?: string
          invoice_number: string
          mode?: string
          notes?: string | null
          pdf_path?: string | null
          proforma_invoice_id?: string | null
          reference?: string | null
          updated_at?: string
          visit_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          id?: string
          invoice_date?: string
          invoice_number?: string
          mode?: string
          notes?: string | null
          pdf_path?: string | null
          proforma_invoice_id?: string | null
          reference?: string | null
          updated_at?: string
          visit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tax_invoices_proforma_invoice_id_fkey"
            columns: ["proforma_invoice_id"]
            isOneToOne: false
            referencedRelation: "proforma_invoices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tax_invoices_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      team_members: {
        Row: {
          created_at: string
          email: string
          id: string
          status: Database["public"]["Enums"]["team_member_status"]
          updated_at: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          status?: Database["public"]["Enums"]["team_member_status"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          status?: Database["public"]["Enums"]["team_member_status"]
          updated_at?: string
        }
        Relationships: []
      }
      villages: {
        Row: {
          active_since: string | null
          artisan_families_engaged: number | null
          craft_type: string | null
          created_at: string
          created_by: string | null
          id: string
          is_active: boolean
          name: string
          notes: string | null
          partner_type: string | null
          region: string | null
          total_households: number | null
          updated_at: string
          women_participants: number | null
        }
        Insert: {
          active_since?: string | null
          artisan_families_engaged?: number | null
          craft_type?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          partner_type?: string | null
          region?: string | null
          total_households?: number | null
          updated_at?: string
          women_participants?: number | null
        }
        Update: {
          active_since?: string | null
          artisan_families_engaged?: number | null
          craft_type?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          partner_type?: string | null
          region?: string | null
          total_households?: number | null
          updated_at?: string
          women_participants?: number | null
        }
        Relationships: []
      }
      visit_experiences: {
        Row: {
          created_at: string
          experience_id: string
          visit_id: string
        }
        Insert: {
          created_at?: string
          experience_id: string
          visit_id: string
        }
        Update: {
          created_at?: string
          experience_id?: string
          visit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "visit_experiences_experience_id_fkey"
            columns: ["experience_id"]
            isOneToOne: false
            referencedRelation: "experiences"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visit_experiences_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      visit_facilitators: {
        Row: {
          created_at: string
          facilitator_id: string
          position: number
          visit_id: string
        }
        Insert: {
          created_at?: string
          facilitator_id: string
          position?: number
          visit_id: string
        }
        Update: {
          created_at?: string
          facilitator_id?: string
          position?: number
          visit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "visit_facilitators_facilitator_id_fkey"
            columns: ["facilitator_id"]
            isOneToOne: false
            referencedRelation: "facilitators"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visit_facilitators_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      visit_guests: {
        Row: {
          created_at: string
          created_by: string | null
          feedback_token: string
          id: string
          is_primary: boolean
          lead_id: string
          status: string
          updated_at: string
          visit_id: string
        }
        Insert: {
          created_at?: string
          created_by?: string | null
          feedback_token?: string
          id?: string
          is_primary?: boolean
          lead_id: string
          status?: string
          updated_at?: string
          visit_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          feedback_token?: string
          id?: string
          is_primary?: boolean
          lead_id?: string
          status?: string
          updated_at?: string
          visit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "visit_guests_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visit_guests_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      visit_insight_files: {
        Row: {
          content_type: string
          created_at: string
          file_name: string
          id: string
          size_bytes: number
          storage_path: string
          uploaded_by: string | null
          visit_id: string
        }
        Insert: {
          content_type: string
          created_at?: string
          file_name: string
          id?: string
          size_bytes: number
          storage_path: string
          uploaded_by?: string | null
          visit_id: string
        }
        Update: {
          content_type?: string
          created_at?: string
          file_name?: string
          id?: string
          size_bytes?: number
          storage_path?: string
          uploaded_by?: string | null
          visit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "visit_insight_files_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      visit_message_rules: {
        Row: {
          anchor: string
          created_at: string
          enabled: boolean
          id: string
          name: string
          offset_minutes: number
          recipients: string
          source_item_id: string | null
          template_language: string
          template_name: string
          updated_at: string
          visit_id: string
        }
        Insert: {
          anchor: string
          created_at?: string
          enabled?: boolean
          id?: string
          name: string
          offset_minutes?: number
          recipients?: string
          source_item_id?: string | null
          template_language?: string
          template_name: string
          updated_at?: string
          visit_id: string
        }
        Update: {
          anchor?: string
          created_at?: string
          enabled?: boolean
          id?: string
          name?: string
          offset_minutes?: number
          recipients?: string
          source_item_id?: string | null
          template_language?: string
          template_name?: string
          updated_at?: string
          visit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "visit_message_rules_source_item_id_fkey"
            columns: ["source_item_id"]
            isOneToOne: false
            referencedRelation: "message_rule_set_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visit_message_rules_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      visit_sales: {
        Row: {
          amount: number
          channel: string
          created_at: string
          created_by: string | null
          id: string
          invoice_id: string
          updated_at: string
          visit_id: string
        }
        Insert: {
          amount: number
          channel: string
          created_at?: string
          created_by?: string | null
          id?: string
          invoice_id: string
          updated_at?: string
          visit_id: string
        }
        Update: {
          amount?: number
          channel?: string
          created_at?: string
          created_by?: string | null
          id?: string
          invoice_id?: string
          updated_at?: string
          visit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "visit_sales_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      visit_settings: {
        Row: {
          auto_complete_after_hours: number
          dry_run: boolean
          expiry_days: number
          id: boolean
          quiet_end: string
          quiet_start: string
          sends_enabled: boolean
          updated_at: string
          updated_by: string | null
        }
        Insert: {
          auto_complete_after_hours?: number
          dry_run?: boolean
          expiry_days?: number
          id?: boolean
          quiet_end?: string
          quiet_start?: string
          sends_enabled?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          auto_complete_after_hours?: number
          dry_run?: boolean
          expiry_days?: number
          id?: boolean
          quiet_end?: string
          quiet_start?: string
          sends_enabled?: boolean
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      visit_villages: {
        Row: {
          created_at: string
          village_id: string
          visit_id: string
        }
        Insert: {
          created_at?: string
          village_id: string
          visit_id: string
        }
        Update: {
          created_at?: string
          village_id?: string
          visit_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "visit_villages_village_id_fkey"
            columns: ["village_id"]
            isOneToOne: false
            referencedRelation: "villages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visit_villages_visit_id_fkey"
            columns: ["visit_id"]
            isOneToOne: false
            referencedRelation: "visits"
            referencedColumns: ["id"]
          },
        ]
      }
      visits: {
        Row: {
          amount_charged: number | null
          amount_to_artisans: number | null
          booking_channel: string | null
          completed_at: string | null
          completed_by: string | null
          created_at: string
          created_by: string | null
          end_at: string | null
          end_date: string | null
          end_time: string | null
          facilitator: string | null
          facilitator_id: string | null
          feedback_form_id: string | null
          headcount: number | null
          id: string
          insights: string | null
          notes: string | null
          origin_place: string | null
          partner_id: string | null
          poc_name: string | null
          poc_phone: string | null
          program_categories: string[]
          program_category: string
          source: string | null
          start_at: string | null
          start_time: string | null
          status: string
          updated_at: string
          visit_date: string | null
          visit_type: string
          visitor_category: string | null
          visitor_group: string | null
        }
        Insert: {
          amount_charged?: number | null
          amount_to_artisans?: number | null
          booking_channel?: string | null
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          created_by?: string | null
          end_at?: string | null
          end_date?: string | null
          end_time?: string | null
          facilitator?: string | null
          facilitator_id?: string | null
          feedback_form_id?: string | null
          headcount?: number | null
          id?: string
          insights?: string | null
          notes?: string | null
          origin_place?: string | null
          partner_id?: string | null
          poc_name?: string | null
          poc_phone?: string | null
          program_categories: string[]
          program_category?: string
          source?: string | null
          start_at?: string | null
          start_time?: string | null
          status?: string
          updated_at?: string
          visit_date?: string | null
          visit_type?: string
          visitor_category?: string | null
          visitor_group?: string | null
        }
        Update: {
          amount_charged?: number | null
          amount_to_artisans?: number | null
          booking_channel?: string | null
          completed_at?: string | null
          completed_by?: string | null
          created_at?: string
          created_by?: string | null
          end_at?: string | null
          end_date?: string | null
          end_time?: string | null
          facilitator?: string | null
          facilitator_id?: string | null
          feedback_form_id?: string | null
          headcount?: number | null
          id?: string
          insights?: string | null
          notes?: string | null
          origin_place?: string | null
          partner_id?: string | null
          poc_name?: string | null
          poc_phone?: string | null
          program_categories?: string[]
          program_category?: string
          source?: string | null
          start_at?: string | null
          start_time?: string | null
          status?: string
          updated_at?: string
          visit_date?: string | null
          visit_type?: string
          visitor_category?: string | null
          visitor_group?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "visits_facilitator_id_fkey"
            columns: ["facilitator_id"]
            isOneToOne: false
            referencedRelation: "facilitators"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visits_feedback_form_id_fkey"
            columns: ["feedback_form_id"]
            isOneToOne: false
            referencedRelation: "forms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visits_partner_id_fkey"
            columns: ["partner_id"]
            isOneToOne: false
            referencedRelation: "partners"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_conversations: {
        Row: {
          ai_enabled: boolean
          contact_bsuid: string | null
          contact_name: string | null
          contact_phone: string | null
          contact_phone_normalized: string | null
          created_at: string
          handoff_reason: string | null
          id: string
          last_inbound_at: string | null
          last_message_at: string | null
          last_message_preview: string | null
          lead_id: string | null
          needs_human: boolean
          unread_count: number
          updated_at: string
          zernio_account_id: string
          zernio_conversation_id: string
        }
        Insert: {
          ai_enabled?: boolean
          contact_bsuid?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          contact_phone_normalized?: string | null
          created_at?: string
          handoff_reason?: string | null
          id?: string
          last_inbound_at?: string | null
          last_message_at?: string | null
          last_message_preview?: string | null
          lead_id?: string | null
          needs_human?: boolean
          unread_count?: number
          updated_at?: string
          zernio_account_id: string
          zernio_conversation_id: string
        }
        Update: {
          ai_enabled?: boolean
          contact_bsuid?: string | null
          contact_name?: string | null
          contact_phone?: string | null
          contact_phone_normalized?: string | null
          created_at?: string
          handoff_reason?: string | null
          id?: string
          last_inbound_at?: string | null
          last_message_at?: string | null
          last_message_preview?: string | null
          lead_id?: string | null
          needs_human?: boolean
          unread_count?: number
          updated_at?: string
          zernio_account_id?: string
          zernio_conversation_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_conversations_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_messages: {
        Row: {
          attachments: Json
          body: string | null
          conversation_id: string
          created_at: string
          direction: string
          error: string | null
          id: string
          kind: string
          platform_message_id: string | null
          sender_type: string
          sent_at: string
          sent_by: string | null
          status: string
          template_language: string | null
          template_name: string | null
          tool_trace: Json
          zernio_message_id: string | null
        }
        Insert: {
          attachments?: Json
          body?: string | null
          conversation_id: string
          created_at?: string
          direction: string
          error?: string | null
          id?: string
          kind?: string
          platform_message_id?: string | null
          sender_type: string
          sent_at?: string
          sent_by?: string | null
          status?: string
          template_language?: string | null
          template_name?: string | null
          tool_trace?: Json
          zernio_message_id?: string | null
        }
        Update: {
          attachments?: Json
          body?: string | null
          conversation_id?: string
          created_at?: string
          direction?: string
          error?: string | null
          id?: string
          kind?: string
          platform_message_id?: string | null
          sender_type?: string
          sent_at?: string
          sent_by?: string | null
          status?: string
          template_language?: string | null
          template_name?: string | null
          tool_trace?: Json
          zernio_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      whatsapp_template_bindings: {
        Row: {
          created_at: string
          language: string
          template_name: string
          updated_at: string
          updated_by: string | null
          variables: Json
        }
        Insert: {
          created_at?: string
          language: string
          template_name: string
          updated_at?: string
          updated_by?: string | null
          variables?: Json
        }
        Update: {
          created_at?: string
          language?: string
          template_name?: string
          updated_at?: string
          updated_by?: string | null
          variables?: Json
        }
        Relationships: []
      }
      zernio_webhook_events: {
        Row: {
          error: string | null
          event: string
          event_id: string
          processed_at: string | null
          received_at: string
        }
        Insert: {
          error?: string | null
          event: string
          event_id: string
          processed_at?: string | null
          received_at?: string
        }
        Update: {
          error?: string | null
          event?: string
          event_id?: string
          processed_at?: string | null
          received_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      add_openai_api_key: {
        Args: {
          p_created_by: string
          p_key: string
          p_label: string
          p_make_active: boolean
        }
        Returns: string
      }
      agent_submissions_for_phone: {
        Args: { p_limit?: number; p_phone: string }
        Returns: {
          answers: Json
          completed_at: string
          created_at: string
          form_id: string
          form_title: string
          status: Database["public"]["Enums"]["submission_status"]
          submission_id: string
        }[]
      }
      agent_upsert_lead: {
        Args: { p_attributes: Json; p_name: string; p_phone: string }
        Returns: Json
      }
      agent_visit_itinerary_for_phone: {
        Args: { p_phone: string; p_visit_id: string }
        Returns: Json
      }
      agent_visits_for_phone: {
        Args: { p_limit?: number; p_phone: string; p_scope?: string }
        Returns: {
          end_time: string
          experience_names: string[]
          facilitator: string
          guest_status: string
          poc_name: string
          poc_phone: string
          start_time: string
          status: string
          village_names: string[]
          visit_date: string
          visit_id: string
          visit_type: string
        }[]
      }
      answer_to_text: { Args: { p_value: Json }; Returns: string }
      auto_complete_visits: { Args: never; Returns: number }
      claim_scheduled_sends: {
        Args: { p_limit?: number }
        Returns: {
          attempts: number
          claimed_at: string | null
          created_at: string
          error_class: string | null
          expires_at: string | null
          id: string
          last_error: string | null
          params_sent: Json | null
          platform_message_id: string | null
          rule_id: string
          run_at: string
          send_started_at: string | null
          sent_at: string | null
          status: string
          updated_at: string
          visit_guest_id: string
          visit_id: string
          zernio_conversation_id: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "scheduled_whatsapp_sends"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      dashboard_feedback_stats: {
        Args: {
          p_booking_channel?: string
          p_from: string
          p_program?: string
          p_to: string
          p_village_id?: string
          p_visitor_category?: string
        }
        Returns: Json
      }
      dashboard_revenue_stats: {
        Args: {
          p_booking_channel?: string
          p_from: string
          p_program?: string
          p_to: string
          p_village_id?: string
          p_visitor_category?: string
        }
        Returns: Json
      }
      dashboard_stats: {
        Args: {
          p_booking_channel?: string
          p_from: string
          p_program?: string
          p_to: string
          p_village_id?: string
          p_visitor_category?: string
        }
        Returns: Json
      }
      delete_openai_api_key: { Args: { p_id: string }; Returns: undefined }
      feedback_save: {
        Args: { p_answers: Json; p_complete?: boolean; p_token: string }
        Returns: Json
      }
      feedback_session: { Args: { p_token: string }; Returns: Json }
      get_active_openai_api_key: { Args: never; Returns: string }
      get_openai_api_key: { Args: { p_id: string }; Returns: string }
      hook_restrict_signup_to_active_team_members: {
        Args: { event: Json }
        Returns: Json
      }
      is_active_team_member: { Args: never; Returns: boolean }
      kb_tags_to_text: { Args: { p_tags: string[] }; Returns: string }
      lead_attribute_value: {
        Args: {
          p_options: string[]
          p_raw: string
          p_type: Database["public"]["Enums"]["lead_attribute_type"]
        }
        Returns: Json
      }
      normalize_phone: { Args: { p_phone: string }; Returns: string }
      proforma_invoice_recalc: {
        Args: { p_invoice_id: string }
        Returns: undefined
      }
      proforma_invoice_sync_paid_status: {
        Args: { p_invoice_id: string }
        Returns: undefined
      }
      save_proforma_invoice: {
        Args: { p_id: string; p_invoice: Json; p_items: Json }
        Returns: string
      }
      save_service: {
        Args: {
          p_id: string
          p_service: Json
          p_slabs: Json
          p_village_ids: string[]
        }
        Returns: string
      }
      search_knowledge_base: {
        Args: { p_limit?: number; p_query: string }
        Returns: {
          category: string
          excerpt: string
          id: string
          rank: number
          tags: string[]
          title: string
        }[]
      }
      set_active_openai_api_key: { Args: { p_id: string }; Returns: undefined }
      sync_form_leads: { Args: { p_form_id: string }; Returns: number }
      sync_visit_charges: { Args: { p_visit_id: string }; Returns: undefined }
    }
    Enums: {
      form_field_type:
        | "short_text"
        | "long_text"
        | "number"
        | "email"
        | "phone"
        | "date"
        | "multiple_choice"
        | "checkboxes"
        | "dropdown"
        | "rating"
        | "linear_scale"
        | "file_upload"
        | "section"
      form_status: "draft" | "published" | "archived"
      lead_attribute_type: "text" | "number" | "date" | "select"
      submission_status: "in_progress" | "completed"
      team_member_status: "active" | "inactive"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      form_field_type: [
        "short_text",
        "long_text",
        "number",
        "email",
        "phone",
        "date",
        "multiple_choice",
        "checkboxes",
        "dropdown",
        "rating",
        "linear_scale",
        "file_upload",
        "section",
      ],
      form_status: ["draft", "published", "archived"],
      lead_attribute_type: ["text", "number", "date", "select"],
      submission_status: ["in_progress", "completed"],
      team_member_status: ["active", "inactive"],
    },
  },
} as const
