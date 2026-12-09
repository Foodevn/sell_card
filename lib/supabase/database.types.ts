export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  public: {
    Tables: {
      addresses: {
        Row: {
          created_at: string
          detail: string
          district_id: number | null
          district_name: string | null
          full_name: string
          id: string
          is_default: boolean
          phone: string
          province_id: number | null
          province_name: string
          updated_at: string
          user_id: string
          ward_code: string | null
          ward_name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          detail: string
          district_id?: number | null
          district_name?: string | null
          full_name: string
          id?: string
          is_default?: boolean
          phone: string
          province_id?: number | null
          province_name: string
          updated_at?: string
          user_id: string
          ward_code?: string | null
          ward_name: string
        }
        Update: {
          created_at?: string
          detail?: string
          district_id?: number | null
          district_name?: string | null
          full_name?: string
          id?: string
          is_default?: boolean
          phone?: string
          province_id?: number | null
          province_name?: string
          updated_at?: string
          user_id?: string
          ward_code?: string | null
          ward_name?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          diff: Json | null
          entity: string
          entity_id: string | null
          id: number
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          diff?: Json | null
          entity: string
          entity_id?: string | null
          id?: never
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          diff?: Json | null
          entity?: string
          entity_id?: string | null
          id?: never
        }
        Relationships: []
      }
      cards: {
        Row: {
          created_at: string
          game_id: string
          id: string
          image_url: string | null
          name: string
          number: string
          rarity: string | null
          search_text: string
          set_id: string
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          game_id: string
          id?: string
          image_url?: string | null
          name: string
          number: string
          rarity?: string | null
          search_text?: string
          set_id: string
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          game_id?: string
          id?: string
          image_url?: string | null
          name?: string
          number?: string
          rarity?: string | null
          search_text?: string
          set_id?: string
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'cards_game_id_fkey'
            columns: ['game_id']
            isOneToOne: false
            referencedRelation: 'games'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'cards_set_id_fkey'
            columns: ['set_id']
            isOneToOne: false
            referencedRelation: 'sets'
            referencedColumns: ['id']
          },
        ]
      }
      cart_holds: {
        Row: {
          created_at: string
          expires_at: string
          graded_item_id: string | null
          id: string
          listing_id: string | null
          qty: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at: string
          graded_item_id?: string | null
          id?: string
          listing_id?: string | null
          qty: number
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string
          graded_item_id?: string | null
          id?: string
          listing_id?: string | null
          qty?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: 'cart_holds_graded_item_id_fkey'
            columns: ['graded_item_id']
            isOneToOne: false
            referencedRelation: 'graded_items'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'cart_holds_listing_id_fkey'
            columns: ['listing_id']
            isOneToOne: false
            referencedRelation: 'listings'
            referencedColumns: ['id']
          },
        ]
      }
      coupons: {
        Row: {
          active: boolean
          code: string
          created_at: string
          ends_at: string | null
          id: string
          max_discount: number | null
          max_uses: number | null
          min_total: number
          starts_at: string | null
          type: Database['public']['Enums']['coupon_type']
          updated_at: string
          used_count: number
          value: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          ends_at?: string | null
          id?: string
          max_discount?: number | null
          max_uses?: number | null
          min_total?: number
          starts_at?: string | null
          type: Database['public']['Enums']['coupon_type']
          updated_at?: string
          used_count?: number
          value: number
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          ends_at?: string | null
          id?: string
          max_discount?: number | null
          max_uses?: number | null
          min_total?: number
          starts_at?: string | null
          type?: Database['public']['Enums']['coupon_type']
          updated_at?: string
          used_count?: number
          value?: number
        }
        Relationships: []
      }
      games: {
        Row: {
          color: string
          created_at: string
          id: string
          name: string
          slug: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          id?: string
          name: string
          slug: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          color?: string
          created_at?: string
          id?: string
          name?: string
          slug?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      graded_items: {
        Row: {
          back_image_url: string | null
          card_id: string
          cert_number: string
          created_at: string
          front_image_url: string | null
          grade: number
          grader: Database['public']['Enums']['grader']
          id: string
          language: Database['public']['Enums']['card_language']
          note: string | null
          price: number
          status: Database['public']['Enums']['graded_status']
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          back_image_url?: string | null
          card_id: string
          cert_number: string
          created_at?: string
          front_image_url?: string | null
          grade: number
          grader: Database['public']['Enums']['grader']
          id?: string
          language?: Database['public']['Enums']['card_language']
          note?: string | null
          price: number
          status?: Database['public']['Enums']['graded_status']
          updated_at?: string
        }
        Update: {
          back_image_url?: string | null
          card_id?: string
          cert_number?: string
          created_at?: string
          front_image_url?: string | null
          grade?: number
          grader?: Database['public']['Enums']['grader']
          id?: string
          language?: Database['public']['Enums']['card_language']
          note?: string | null
          price?: number
          status?: Database['public']['Enums']['graded_status']
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'graded_items_card_id_fkey'
            columns: ['card_id']
            isOneToOne: false
            referencedRelation: 'cards'
            referencedColumns: ['id']
          },
        ]
      }
      listings: {
        Row: {
          card_id: string | null
          compare_at_price: number | null
          condition: Database['public']['Enums']['card_condition'] | null
          created_at: string
          finish: Database['public']['Enums']['card_finish']
          first_edition: boolean
          id: string
          language: Database['public']['Enums']['card_language']
          max_per_customer: number | null
          price: number
          product_id: string | null
          reserved: number
          sku: string | null
          status: Database['public']['Enums']['listing_status']
          stock: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          card_id?: string | null
          compare_at_price?: number | null
          condition?: Database['public']['Enums']['card_condition'] | null
          created_at?: string
          finish?: Database['public']['Enums']['card_finish']
          first_edition?: boolean
          id?: string
          language?: Database['public']['Enums']['card_language']
          max_per_customer?: number | null
          price: number
          product_id?: string | null
          reserved?: number
          sku?: string | null
          status?: Database['public']['Enums']['listing_status']
          stock?: number
          updated_at?: string
        }
        Update: {
          card_id?: string | null
          compare_at_price?: number | null
          condition?: Database['public']['Enums']['card_condition'] | null
          created_at?: string
          finish?: Database['public']['Enums']['card_finish']
          first_edition?: boolean
          id?: string
          language?: Database['public']['Enums']['card_language']
          max_per_customer?: number | null
          price?: number
          product_id?: string | null
          reserved?: number
          sku?: string | null
          status?: Database['public']['Enums']['listing_status']
          stock?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'listings_card_id_fkey'
            columns: ['card_id']
            isOneToOne: false
            referencedRelation: 'cards'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'listings_product_id_fkey'
            columns: ['product_id']
            isOneToOne: false
            referencedRelation: 'products'
            referencedColumns: ['id']
          },
        ]
      }
      order_items: {
        Row: {
          graded_item_id: string | null
          id: string
          line_total: number
          listing_id: string | null
          order_id: string
          qty: number
          snapshot: NonNullable<Json>
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          graded_item_id?: string | null
          id?: string
          line_total: number
          listing_id?: string | null
          order_id: string
          qty: number
          snapshot: NonNullable<Json>
          unit_price: number
        }
        Update: {
          graded_item_id?: string | null
          id?: string
          line_total?: number
          listing_id?: string | null
          order_id?: string
          qty?: number
          snapshot?: NonNullable<Json>
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: 'order_items_graded_item_id_fkey'
            columns: ['graded_item_id']
            isOneToOne: false
            referencedRelation: 'graded_items'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'order_items_listing_id_fkey'
            columns: ['listing_id']
            isOneToOne: false
            referencedRelation: 'listings'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'order_items_order_id_fkey'
            columns: ['order_id']
            isOneToOne: false
            referencedRelation: 'orders'
            referencedColumns: ['id']
          },
        ]
      }
      orders: {
        Row: {
          cancel_reason: string | null
          cancelled_at: string | null
          code: string
          coupon_id: string | null
          created_at: string
          discount: number
          email: string | null
          expires_at: string | null
          id: string
          note: string | null
          paid_at: string | null
          payment_method: Database['public']['Enums']['payment_method']
          shipping_address: NonNullable<Json>
          shipping_fee: number
          status: Database['public']['Enums']['order_status']
          subtotal: number
          total: number
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          code: string
          coupon_id?: string | null
          created_at?: string
          discount?: number
          email?: string | null
          expires_at?: string | null
          id?: string
          note?: string | null
          paid_at?: string | null
          payment_method: Database['public']['Enums']['payment_method']
          shipping_address: NonNullable<Json>
          shipping_fee?: number
          status: Database['public']['Enums']['order_status']
          subtotal: number
          total: number
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          cancel_reason?: string | null
          cancelled_at?: string | null
          code?: string
          coupon_id?: string | null
          created_at?: string
          discount?: number
          email?: string | null
          expires_at?: string | null
          id?: string
          note?: string | null
          paid_at?: string | null
          payment_method?: Database['public']['Enums']['payment_method']
          shipping_address?: NonNullable<Json>
          shipping_fee?: number
          status?: Database['public']['Enums']['order_status']
          subtotal?: number
          total?: number
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: 'orders_coupon_id_fkey'
            columns: ['coupon_id']
            isOneToOne: false
            referencedRelation: 'coupons'
            referencedColumns: ['id']
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string
          id: string
          order_id: string
          provider: Database['public']['Enums']['payment_method']
          provider_txn_id: string | null
          raw: Json | null
          status: Database['public']['Enums']['payment_status']
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          order_id: string
          provider: Database['public']['Enums']['payment_method']
          provider_txn_id?: string | null
          raw?: Json | null
          status: Database['public']['Enums']['payment_status']
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          order_id?: string
          provider?: Database['public']['Enums']['payment_method']
          provider_txn_id?: string | null
          raw?: Json | null
          status?: Database['public']['Enums']['payment_status']
        }
        Relationships: [
          {
            foreignKeyName: 'payments_order_id_fkey'
            columns: ['order_id']
            isOneToOne: false
            referencedRelation: 'orders'
            referencedColumns: ['id']
          },
        ]
      }
      products: {
        Row: {
          created_at: string
          description: string | null
          game_id: string | null
          id: string
          image_url: string | null
          kind: Database['public']['Enums']['product_kind']
          name: string
          search_text: string
          set_id: string | null
          slug: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          game_id?: string | null
          id?: string
          image_url?: string | null
          kind: Database['public']['Enums']['product_kind']
          name: string
          search_text?: string
          set_id?: string | null
          slug: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          game_id?: string | null
          id?: string
          image_url?: string | null
          kind?: Database['public']['Enums']['product_kind']
          name?: string
          search_text?: string
          set_id?: string | null
          slug?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'products_game_id_fkey'
            columns: ['game_id']
            isOneToOne: false
            referencedRelation: 'games'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'products_set_id_fkey'
            columns: ['set_id']
            isOneToOne: false
            referencedRelation: 'sets'
            referencedColumns: ['id']
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          full_name: string | null
          id: string
          phone: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string | null
          id: string
          phone?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          id?: string
          phone?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      sets: {
        Row: {
          code: string
          created_at: string
          game_id: string
          id: string
          name: string
          release_date: string | null
          slug: string
          total_cards: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          game_id: string
          id?: string
          name: string
          release_date?: string | null
          slug: string
          total_cards?: number | null
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          game_id?: string
          id?: string
          name?: string
          release_date?: string | null
          slug?: string
          total_cards?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'sets_game_id_fkey'
            columns: ['game_id']
            isOneToOne: false
            referencedRelation: 'games'
            referencedColumns: ['id']
          },
        ]
      }
      shipments: {
        Row: {
          carrier: string
          created_at: string
          fee: number | null
          id: string
          order_id: string
          status: string
          tracking_code: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          carrier?: string
          created_at?: string
          fee?: number | null
          id?: string
          order_id: string
          status?: string
          tracking_code?: string | null
          updated_at?: string
        }
        Update: {
          carrier?: string
          created_at?: string
          fee?: number | null
          id?: string
          order_id?: string
          status?: string
          tracking_code?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'shipments_order_id_fkey'
            columns: ['order_id']
            isOneToOne: false
            referencedRelation: 'orders'
            referencedColumns: ['id']
          },
        ]
      }
      staff: {
        Row: {
          created_at: string
          role: Database['public']['Enums']['staff_role']
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          role?: Database['public']['Enums']['staff_role']
          user_id: string
        }
        Update: {
          created_at?: string
          role?: Database['public']['Enums']['staff_role']
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _cancel_order: { Args: { p_order_id: string; p_reason: string }; Returns: undefined }
      _coupon_discount: {
        Args: { p_code: string; p_subtotal: number }
        Returns: {
          coupon_id: string
          discount: number
        }[]
      }
      _jarr: { Args: { p: Json }; Returns: string[] }
      _purchased_qty: {
        Args: { p_listing_id: string; p_phone: string; p_user_id: string }
        Returns: number
      }
      _release_holds: { Args: { p_ids: string[] }; Returns: undefined }
      admin_dashboard: { Args: Record<PropertyKey, never>; Returns: Json }
      audit_log_page: {
        Args: { p_entity?: string; p_limit?: number; p_offset?: number }
        Returns: {
          action: string
          actor_email: string
          created_at: string
          diff: Json
          entity: string
          entity_id: string
          id: number
        }[]
      }
      browse_cards: { Args: { p: Json }; Returns: Json }
      browse_graded: { Args: { p: Json }; Returns: Json }
      browse_products: { Args: { p: Json }; Returns: Json }
      cancel_my_order: { Args: { p_order_id: string }; Returns: undefined }
      card_slug: { Args: { p_name: string; p_number: string; p_set_code: string }; Returns: string }
      catalog_facets: { Args: { p_game?: string; p_set?: string }; Returns: Json }
      confirm_manual_payment: { Args: { p_order_id: string }; Returns: undefined }
      expire_unpaid_orders: { Args: Record<PropertyKey, never>; Returns: number }
      f_unaccent: { Args: { '': string }; Returns: string }
      find_user_by_email: { Args: { p_email: string }; Returns: string }
      get_card: { Args: { p_slug: string }; Returns: Json }
      get_graded_item: { Args: { p_id: string }; Returns: Json }
      get_product: { Args: { p_slug: string }; Returns: Json }
      import_card_listings: { Args: { p_rows: Json }; Returns: Json }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      mark_order_paid: {
        Args: {
          p_amount: number
          p_code: string
          p_provider: Database['public']['Enums']['payment_method']
          p_raw?: Json
          p_txn_id: string
        }
        Returns: string
      }
      normalize_search: { Args: { '': string }; Returns: string }
      place_order: {
        Args: {
          p_address: Json
          p_coupon_code?: string
          p_email: string
          p_note?: string
          p_payment_method: Database['public']['Enums']['payment_method']
          p_shipping_fee: number
          p_user_id: string
        }
        Returns: Json
      }
      preview_coupon: { Args: { p_code: string; p_subtotal: number }; Returns: number }
      record_payment_failure: {
        Args: {
          p_amount: number
          p_code: string
          p_provider: Database['public']['Enums']['payment_method']
          p_raw?: Json
          p_txn_id: string
        }
        Returns: undefined
      }
      release_expired_holds: { Args: Record<PropertyKey, never>; Returns: number }
      release_hold: { Args: { p_hold_id: string }; Returns: undefined }
      reserve_graded: { Args: { p_graded_item_id: string }; Returns: string }
      reserve_item: { Args: { p_listing_id: string; p_qty?: number }; Returns: string }
      search_suggest: { Args: { p_q: string }; Returns: Json }
      set_hold_qty: { Args: { p_hold_id: string; p_qty: number }; Returns: string }
      slugify: { Args: { '': string }; Returns: string }
      staff_directory: {
        Args: Record<PropertyKey, never>
        Returns: {
          created_at: string
          email: string
          full_name: string
          role: Database['public']['Enums']['staff_role']
          user_id: string
        }[]
      }
      track_order: { Args: { p_code: string; p_phone: string }; Returns: Json }
      transfer_guest_data: { Args: { p_from: string; p_to: string }; Returns: undefined }
      update_order_status: {
        Args: {
          p_order_id: string
          p_reason?: string
          p_status: Database['public']['Enums']['order_status']
        }
        Returns: undefined
      }
    }
    Enums: {
      card_condition: 'NM' | 'LP' | 'MP' | 'HP' | 'DMG'
      card_finish: 'normal' | 'holo' | 'reverse_holo'
      card_language: 'EN' | 'JP' | 'VN' | 'CN'
      coupon_type: 'percent' | 'fixed'
      graded_status: 'draft' | 'available' | 'reserved' | 'sold'
      grader: 'PSA' | 'BGS' | 'CGC'
      listing_status: 'draft' | 'active' | 'archived'
      order_status:
        | 'pending_payment'
        | 'confirmed'
        | 'paid'
        | 'packing'
        | 'shipping'
        | 'delivered'
        | 'cancelled'
        | 'refunded'
      payment_method: 'cod' | 'vietqr' | 'vnpay' | 'momo' | 'zalopay'
      payment_status: 'pending' | 'succeeded' | 'failed' | 'refunded'
      product_kind: 'sealed' | 'accessory'
      staff_role: 'admin' | 'staff'
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      card_condition: ['NM', 'LP', 'MP', 'HP', 'DMG'],
      card_finish: ['normal', 'holo', 'reverse_holo'],
      card_language: ['EN', 'JP', 'VN', 'CN'],
      coupon_type: ['percent', 'fixed'],
      graded_status: ['draft', 'available', 'reserved', 'sold'],
      grader: ['PSA', 'BGS', 'CGC'],
      listing_status: ['draft', 'active', 'archived'],
      order_status: [
        'pending_payment',
        'confirmed',
        'paid',
        'packing',
        'shipping',
        'delivered',
        'cancelled',
        'refunded',
      ],
      payment_method: ['cod', 'vietqr', 'vnpay', 'momo', 'zalopay'],
      payment_status: ['pending', 'succeeded', 'failed', 'refunded'],
      product_kind: ['sealed', 'accessory'],
      staff_role: ['admin', 'staff'],
    },
  },
} as const
