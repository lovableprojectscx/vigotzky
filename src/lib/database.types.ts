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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      admin_users: {
        Row: {
          created_at: string
          email: string
          full_name: string
          id: string
          is_active: boolean
          last_activity_at: string
          role: string
          slot_number: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          full_name: string
          id: string
          is_active?: boolean
          last_activity_at?: string
          role: string
          slot_number: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          is_active?: boolean
          last_activity_at?: string
          role?: string
          slot_number?: number
          updated_at?: string
        }
        Relationships: []
      }
      campuses: {
        Row: {
          code: string
          id: number
          is_active: boolean
          label: string
          modality: string
        }
        ComputedFields: never
        Insert: {
          code: string
          id: number
          is_active?: boolean
          label: string
          modality: string
        }
        Update: {
          code?: string
          id?: number
          is_active?: boolean
          label?: string
          modality?: string
        }
        Relationships: []
      }
      course_modules: {
        Row: {
          course_id: string
          hours: number
          id: string
          module_order: number
          title: string
          topics: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          hours: number
          id?: string
          module_order: number
          title: string
          topics: string
        }
        Update: {
          course_id?: string
          hours?: number
          id?: string
          module_order?: number
          title?: string
          topics?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_modules_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          banner_url: string | null
          category_code: string
          cert_entity: string | null
          cert_type: string
          created_at: string
          hours: number
          id: string
          investment_amount: number
          investment_label: string
          is_featured: boolean
          modality: string
          promo_label: string | null
          schedule_label: string
          short_summary: string
          slug: string
          sort_order: number
          start_date_label: string
          status: string
          title: string
          updated_at: string
          wa_channel: string
        }
        ComputedFields: never
        Insert: {
          banner_url?: string | null
          category_code: string
          cert_entity?: string | null
          cert_type: string
          created_at?: string
          hours?: number
          id?: string
          investment_amount?: number
          investment_label?: string
          is_featured?: boolean
          modality: string
          promo_label?: string | null
          schedule_label?: string
          short_summary: string
          slug: string
          sort_order?: number
          start_date_label?: string
          status?: string
          title: string
          updated_at?: string
          wa_channel: string
        }
        Update: {
          banner_url?: string | null
          category_code?: string
          cert_entity?: string | null
          cert_type?: string
          created_at?: string
          hours?: number
          id?: string
          investment_amount?: number
          investment_label?: string
          is_featured?: boolean
          modality?: string
          promo_label?: string | null
          schedule_label?: string
          short_summary?: string
          slug?: string
          sort_order?: number
          start_date_label?: string
          status?: string
          title?: string
          updated_at?: string
          wa_channel?: string
        }
        Relationships: [
          {
            foreignKeyName: "courses_category_code_fkey"
            columns: ["category_code"]
            isOneToOne: false
            referencedRelation: "program_categories"
            referencedColumns: ["code"]
          },
        ]
      }
      guardians: {
        Row: {
          contact_email: string | null
          created_at: string
          doc_number: string
          doc_type: string
          full_name: string
          id: string
          phone_whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          contact_email?: string | null
          created_at?: string
          doc_number: string
          doc_type?: string
          full_name: string
          id?: string
          phone_whatsapp?: string | null
        }
        Update: {
          contact_email?: string | null
          created_at?: string
          doc_number?: string
          doc_type?: string
          full_name?: string
          id?: string
          phone_whatsapp?: string | null
        }
        Relationships: []
      }
      peru_holidays: {
        Row: {
          description: string
          holiday_date: string
        }
        ComputedFields: never
        Insert: {
          description: string
          holiday_date: string
        }
        Update: {
          description?: string
          holiday_date?: string
        }
        Relationships: []
      }
      program_categories: {
        Row: {
          code: string
          default_wa_channel: string
          label: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          code: string
          default_wa_channel: string
          label: string
          sort_order: number
        }
        Update: {
          code?: string
          default_wa_channel?: string
          label?: string
          sort_order?: number
        }
        Relationships: []
      }
      reclamacion_audit_logs: {
        Row: {
          actor: string
          created_at: string
          event_type: string
          id: string
          metadata: NonNullable<Json>
          reclamacion_id: string
        }
        ComputedFields: never
        Insert: {
          actor: string
          created_at?: string
          event_type: string
          id?: string
          metadata?: NonNullable<Json>
          reclamacion_id: string
        }
        Update: {
          actor?: string
          created_at?: string
          event_type?: string
          id?: string
          metadata?: NonNullable<Json>
          reclamacion_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reclamacion_audit_logs_reclamacion_id_fkey"
            columns: ["reclamacion_id"]
            isOneToOne: false
            referencedRelation: "reclamaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      reclamaciones: {
        Row: {
          claim_code: string
          claim_type: string
          claimed_amount: number
          consumer_address: string
          consumer_doc_number: string
          consumer_doc_type: string
          consumer_email: string
          consumer_name: string
          consumer_phone: string
          consumer_request: string
          created_at: string
          due_date: string
          final_pdf_path: string | null
          guardian_id: string | null
          id: string
          incident_detail: string
          initial_pdf_path: string | null
          is_minor: boolean
          item_description: string
          item_type: string
          provider_address: string
          provider_name: string
          provider_response: string | null
          provider_ruc: string
          responded_at: string | null
          responded_by: string | null
          retention_until: string
          sla_alert_level: number
          status: string
        }
        ComputedFields: never
        Insert: {
          claim_code: string
          claim_type: string
          claimed_amount?: number
          consumer_address: string
          consumer_doc_number: string
          consumer_doc_type: string
          consumer_email: string
          consumer_name: string
          consumer_phone: string
          consumer_request: string
          created_at?: string
          due_date: string
          final_pdf_path?: string | null
          guardian_id?: string | null
          id?: string
          incident_detail: string
          initial_pdf_path?: string | null
          is_minor?: boolean
          item_description: string
          item_type: string
          provider_address: string
          provider_name: string
          provider_response?: string | null
          provider_ruc: string
          responded_at?: string | null
          responded_by?: string | null
          retention_until?: string
          sla_alert_level?: number
          status?: string
        }
        Update: {
          claim_code?: string
          claim_type?: string
          claimed_amount?: number
          consumer_address?: string
          consumer_doc_number?: string
          consumer_doc_type?: string
          consumer_email?: string
          consumer_name?: string
          consumer_phone?: string
          consumer_request?: string
          created_at?: string
          due_date?: string
          final_pdf_path?: string | null
          guardian_id?: string | null
          id?: string
          incident_detail?: string
          initial_pdf_path?: string | null
          is_minor?: boolean
          item_description?: string
          item_type?: string
          provider_address?: string
          provider_name?: string
          provider_response?: string | null
          provider_ruc?: string
          responded_at?: string | null
          responded_by?: string | null
          retention_until?: string
          sla_alert_level?: number
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "reclamaciones_guardian_id_fkey"
            columns: ["guardian_id"]
            isOneToOne: false
            referencedRelation: "guardians"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reclamaciones_responded_by_fkey"
            columns: ["responded_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
        ]
      }
      registrations: {
        Row: {
          age_group: string
          campus_id: number
          code: string
          commercial_consent: boolean
          consent_at: string
          consent_ip_hash: string
          course_id: string | null
          created_at: string
          dni: string
          grade_or_level: string | null
          guardian_id: string | null
          id: string
          idempotency_key: string
          is_minor: boolean | null
          participant_name: string
          phone_whatsapp: string
          privacy_consent: boolean
          program_snapshot: string
          school_name: string | null
          status: string
          type: string
          unsch_area: string | null
          updated_at: string
          wa_target_channel: string
        }
        ComputedFields: never
        Insert: {
          age_group: string
          campus_id: number
          code: string
          commercial_consent?: boolean
          consent_at?: string
          consent_ip_hash: string
          course_id?: string | null
          created_at?: string
          dni: string
          grade_or_level?: string | null
          guardian_id?: string | null
          id?: string
          idempotency_key: string
          is_minor?: never
          participant_name: string
          phone_whatsapp: string
          privacy_consent: boolean
          program_snapshot: string
          school_name?: string | null
          status?: string
          type: string
          unsch_area?: string | null
          updated_at?: string
          wa_target_channel: string
        }
        Update: {
          age_group?: string
          campus_id?: number
          code?: string
          commercial_consent?: boolean
          consent_at?: string
          consent_ip_hash?: string
          course_id?: string | null
          created_at?: string
          dni?: string
          grade_or_level?: string | null
          guardian_id?: string | null
          id?: string
          idempotency_key?: string
          is_minor?: never
          participant_name?: string
          phone_whatsapp?: string
          privacy_consent?: boolean
          program_snapshot?: string
          school_name?: string | null
          status?: string
          type?: string
          unsch_area?: string | null
          updated_at?: string
          wa_target_channel?: string
        }
        Relationships: [
          {
            foreignKeyName: "registrations_campus_id_fkey"
            columns: ["campus_id"]
            isOneToOne: false
            referencedRelation: "campuses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registrations_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "registrations_guardian_id_fkey"
            columns: ["guardian_id"]
            isOneToOne: false
            referencedRelation: "guardians"
            referencedColumns: ["id"]
          },
        ]
      }
      resources: {
        Row: {
          description: string
          download_count: number
          slug: string
          storage_path: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          description?: string
          download_count?: number
          slug: string
          storage_path: string
          title: string
          updated_at?: string
        }
        Update: {
          description?: string
          download_count?: number
          slug?: string
          storage_path?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      simulacro_attempt_answers: {
        Row: {
          id: string
          is_correct: boolean
          lead_id: string
          question_id: string
          selected_option: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          is_correct: boolean
          lead_id: string
          question_id: string
          selected_option: string
        }
        Update: {
          id?: string
          is_correct?: boolean
          lead_id?: string
          question_id?: string
          selected_option?: string
        }
        Relationships: [
          {
            foreignKeyName: "simulacro_attempt_answers_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "simulacro_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "simulacro_attempt_answers_question_id_fkey"
            columns: ["question_id"]
            isOneToOne: false
            referencedRelation: "simulacro_questions"
            referencedColumns: ["id"]
          },
        ]
      }
      simulacro_leads: {
        Row: {
          attempt_token: string
          commercial_consent: boolean
          created_at: string
          id: string
          is_adult_confirmed: boolean
          lead_name: string | null
          mode: string
          phone_whatsapp: string | null
          privacy_consent: boolean
          score: number
          total_questions: number
          unlocked_at: string | null
        }
        ComputedFields: never
        Insert: {
          attempt_token?: string
          commercial_consent?: boolean
          created_at?: string
          id?: string
          is_adult_confirmed?: boolean
          lead_name?: string | null
          mode: string
          phone_whatsapp?: string | null
          privacy_consent?: boolean
          score: number
          total_questions?: number
          unlocked_at?: string | null
        }
        Update: {
          attempt_token?: string
          commercial_consent?: boolean
          created_at?: string
          id?: string
          is_adult_confirmed?: boolean
          lead_name?: string | null
          mode?: string
          phone_whatsapp?: string | null
          privacy_consent?: boolean
          score?: number
          total_questions?: number
          unlocked_at?: string | null
        }
        Relationships: []
      }
      simulacro_questions: {
        Row: {
          correct_option: string
          explanation: string
          id: string
          is_active: boolean
          mode: string
          option_a: string
          option_b: string
          option_c: string
          prompt: string
          question_order: number
          topic: string
        }
        ComputedFields: never
        Insert: {
          correct_option: string
          explanation: string
          id?: string
          is_active?: boolean
          mode: string
          option_a: string
          option_b: string
          option_c: string
          prompt: string
          question_order: number
          topic: string
        }
        Update: {
          correct_option?: string
          explanation?: string
          id?: string
          is_active?: boolean
          mode?: string
          option_a?: string
          option_b?: string
          option_c?: string
          prompt?: string
          question_order?: number
          topic?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          claims_notification_email: string
          classroom_mode: string
          classroom_url: string
          id: number
          legal_address: string
          legal_business_name: string
          legal_ruc: string
          rnpdp_codes: string
          updated_at: string
          updated_by: string | null
          wa_coar_preu: string
          wa_docentes: string
        }
        ComputedFields: never
        Insert: {
          claims_notification_email?: string
          classroom_mode?: string
          classroom_url?: string
          id?: number
          legal_address?: string
          legal_business_name?: string
          legal_ruc?: string
          rnpdp_codes?: string
          updated_at?: string
          updated_by?: string | null
          wa_coar_preu?: string
          wa_docentes?: string
        }
        Update: {
          claims_notification_email?: string
          classroom_mode?: string
          classroom_url?: string
          id?: number
          legal_address?: string
          legal_business_name?: string
          legal_ruc?: string
          rnpdp_codes?: string
          updated_at?: string
          updated_by?: string | null
          wa_coar_preu?: string
          wa_docentes?: string
        }
        Relationships: [
          {
            foreignKeyName: "site_settings_updated_by_fkey"
            columns: ["updated_by"]
            isOneToOne: false
            referencedRelation: "admin_users"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      calculate_business_due_date: {
        Args: { business_days?: number; start_ts: string }
        Returns: string
      }
      evaluate_simulacro: {
        Args: { p_answers: Json; p_mode: string }
        Returns: Json
      }
      get_simulacro_questions: {
        Args: { p_mode: string }
        Returns: {
          id: string
          mode: string
          option_a: string
          option_b: string
          option_c: string
          prompt: string
          question_order: number
          topic: string
        }[]
      }
      increment_resource_download: { Args: { p_slug: string }; Returns: string }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_director: { Args: Record<PropertyKey, never>; Returns: boolean }
      lookup_reclamacion: {
        Args: { p_claim_code: string; p_verifier: string }
        Returns: Json
      }
      register_participant: {
        Args: {
          p_age_group?: string
          p_campus_code?: string
          p_commercial_consent?: boolean
          p_course_slug?: string
          p_dni?: string
          p_grade_or_level?: string
          p_guardian_dni?: string
          p_guardian_name?: string
          p_guardian_phone?: string
          p_idempotency_key: string
          p_participant_name?: string
          p_phone_whatsapp?: string
          p_privacy_consent?: boolean
          p_school_name?: string
          p_type: string
          p_unsch_area?: string
        }
        Returns: Json
      }
      submit_reclamacion: {
        Args: {
          p_claim_type?: string
          p_claimed_amount?: number
          p_consumer_address: string
          p_consumer_doc_number: string
          p_consumer_doc_type: string
          p_consumer_email: string
          p_consumer_name: string
          p_consumer_phone: string
          p_consumer_request?: string
          p_guardian_contact?: string
          p_guardian_doc_number?: string
          p_guardian_name?: string
          p_incident_detail?: string
          p_is_minor?: boolean
          p_item_description?: string
          p_item_type?: string
        }
        Returns: Json
      }
      unlock_simulacro_lead: {
        Args: {
          p_attempt_token: string
          p_commercial_consent?: boolean
          p_is_adult_confirmed: boolean
          p_lead_name: string
          p_phone_whatsapp: string
          p_privacy_consent: boolean
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const

