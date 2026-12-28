// Kiểu TypeScript của database (sql/tcg_shop_schema.sql), cùng dạng file mà `supabase gen types` sinh ra,
// để supabase-js kiểm tra tên bảng / cột và suy ra kiểu kết quả của select (kể cả select lồng bảng).
//
// Viết tay theo schema v2. Đổi schema thì sửa file này cho khớp, hoặc sinh lại:
//   npx supabase gen types typescript --project-id <project-ref> > src/lib/supabase/database.types.ts
// (khi sinh lại, giữ phần type helper ở cuối file).

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  public: {
    Tables: {
      games: {
        Row: { id: number; name: string; slug: string };
        Insert: { id?: number; name: string; slug: string };
        Update: { id?: number; name?: string; slug?: string };
        Relationships: [];
      };
      card_sets: {
        Row: { id: number; game_id: number; name: string; code: string; release_date: string | null };
        Insert: { id?: number; game_id: number; name: string; code: string; release_date?: string | null };
        Update: { id?: number; game_id?: number; name?: string; code?: string; release_date?: string | null };
        Relationships: [
          {
            foreignKeyName: "card_sets_game_id_fkey";
            columns: ["game_id"];
            isOneToOne: false;
            referencedRelation: "games";
            referencedColumns: ["id"];
          },
        ];
      };
      cards: {
        Row: {
          id: number;
          set_id: number;
          name: string;
          card_number: string;
          rarity: string;
          card_type: string | null;
          image_url: string | null;
          attributes: Json | null;
        };
        Insert: {
          id?: number;
          set_id: number;
          name: string;
          card_number: string;
          rarity: string;
          card_type?: string | null;
          image_url?: string | null;
          attributes?: Json | null;
        };
        Update: {
          id?: number;
          set_id?: number;
          name?: string;
          card_number?: string;
          rarity?: string;
          card_type?: string | null;
          image_url?: string | null;
          attributes?: Json | null;
        };
        Relationships: [
          {
            foreignKeyName: "cards_set_id_fkey";
            columns: ["set_id"];
            isOneToOne: false;
            referencedRelation: "card_sets";
            referencedColumns: ["id"];
          },
        ];
      };
      product_types: {
        Row: {
          id: number;
          code: string;
          name: string;
          category: Database["public"]["Enums"]["product_category"];
          can_contain: boolean;
          sort_order: number;
          is_active: boolean;
        };
        Insert: {
          id?: number;
          code: string;
          name: string;
          category: Database["public"]["Enums"]["product_category"];
          can_contain?: boolean;
          sort_order?: number;
          is_active?: boolean;
        };
        Update: {
          id?: number;
          code?: string;
          name?: string;
          category?: Database["public"]["Enums"]["product_category"];
          can_contain?: boolean;
          sort_order?: number;
          is_active?: boolean;
        };
        Relationships: [];
      };
      products: {
        Row: {
          id: string;
          type_id: number;
          set_id: number | null;
          card_id: number | null;
          contains_product_id: string | null;
          contains_quantity: number | null;
          cards_per_pack: number | null;
          name: string;
          description: string | null;
          language: Database["public"]["Enums"]["card_language"];
          finish: Database["public"]["Enums"]["card_finish"];
          first_edition: boolean;
          print_group: string;
          grading_company: Database["public"]["Enums"]["grading_company"] | null;
          grade_score: string | null;
          cert_number: string | null;
          image_url: string | null;
          art_from: string;
          art_to: string;
          /** Tình trạng mà price_history theo dõi. Cột do sql/product_admin.sql thêm. */
          price_condition: Database["public"]["Enums"]["card_condition"] | null;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id: string;
          type_id: number;
          set_id?: number | null;
          card_id?: number | null;
          contains_product_id?: string | null;
          contains_quantity?: number | null;
          cards_per_pack?: number | null;
          name: string;
          description?: string | null;
          language?: Database["public"]["Enums"]["card_language"];
          finish?: Database["public"]["Enums"]["card_finish"];
          first_edition?: boolean;
          print_group: string;
          grading_company?: Database["public"]["Enums"]["grading_company"] | null;
          grade_score?: string | null;
          cert_number?: string | null;
          image_url?: string | null;
          art_from?: string;
          art_to?: string;
          price_condition?: Database["public"]["Enums"]["card_condition"] | null;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          type_id?: number;
          set_id?: number | null;
          card_id?: number | null;
          contains_product_id?: string | null;
          contains_quantity?: number | null;
          cards_per_pack?: number | null;
          name?: string;
          description?: string | null;
          language?: Database["public"]["Enums"]["card_language"];
          finish?: Database["public"]["Enums"]["card_finish"];
          first_edition?: boolean;
          print_group?: string;
          grading_company?: Database["public"]["Enums"]["grading_company"] | null;
          grade_score?: string | null;
          cert_number?: string | null;
          image_url?: string | null;
          art_from?: string;
          art_to?: string;
          price_condition?: Database["public"]["Enums"]["card_condition"] | null;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "products_type_id_fkey";
            columns: ["type_id"];
            isOneToOne: false;
            referencedRelation: "product_types";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "products_set_id_fkey";
            columns: ["set_id"];
            isOneToOne: false;
            referencedRelation: "card_sets";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "products_card_id_fkey";
            columns: ["card_id"];
            isOneToOne: false;
            referencedRelation: "cards";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "products_contains_product_id_fkey";
            columns: ["contains_product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      listings: {
        Row: {
          id: string;
          product_id: string;
          condition: Database["public"]["Enums"]["card_condition"] | null;
          sku: string | null;
          price: number;
          stock: number;
          reserved: number;
          is_active: boolean;
        };
        Insert: {
          id: string;
          product_id: string;
          condition?: Database["public"]["Enums"]["card_condition"] | null;
          sku?: string | null;
          price: number;
          stock?: number;
          reserved?: number;
          is_active?: boolean;
        };
        Update: {
          id?: string;
          product_id?: string;
          condition?: Database["public"]["Enums"]["card_condition"] | null;
          sku?: string | null;
          price?: number;
          stock?: number;
          reserved?: number;
          is_active?: boolean;
        };
        Relationships: [
          {
            foreignKeyName: "listings_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      price_history: {
        Row: { product_id: string; month: string; price: number };
        Insert: { product_id: string; month: string; price: number };
        Update: { product_id?: string; month?: string; price?: number };
        Relationships: [
          {
            foreignKeyName: "price_history_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          id: string;
          full_name: string | null;
          phone: string | null;
          address: string | null;
          role: Database["public"]["Enums"]["user_role"];
          marketing_opt_in: boolean;
          /** Chỉ đọc được bằng khóa secret (service_role): khóa publishable không có quyền cột này. */
          note: string | null;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          phone?: string | null;
          address?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
          marketing_opt_in?: boolean;
          note?: string | null;
        };
        Update: {
          id?: string;
          full_name?: string | null;
          phone?: string | null;
          address?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
          marketing_opt_in?: boolean;
          note?: string | null;
        };
        Relationships: [];
      };
      cart_items: {
        Row: { user_id: string; listing_id: string; quantity: number; added_at: string };
        Insert: { user_id?: string; listing_id: string; quantity: number; added_at?: string };
        Update: { user_id?: string; listing_id?: string; quantity?: number; added_at?: string };
        Relationships: [
          {
            foreignKeyName: "cart_items_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "cart_items_listing_id_fkey";
            columns: ["listing_id"];
            isOneToOne: false;
            referencedRelation: "listings";
            referencedColumns: ["id"];
          },
        ];
      };
      orders: {
        Row: {
          id: number;
          order_code: string;
          user_id: string | null;
          status: Database["public"]["Enums"]["order_status"];
          ship_name: string;
          ship_phone: string;
          ship_email: string | null;
          ship_province: string;
          ship_address: string;
          customer_note: string | null;
          shipping_method: Database["public"]["Enums"]["shipping_method"];
          tracking_number: string | null;
          subtotal: number;
          shipping_fee: number;
          insurance_fee: number;
          total: number;
          payment_method: Database["public"]["Enums"]["payment_method"];
          payment_status: Database["public"]["Enums"]["payment_status"];
          paid_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: number;
          order_code: string;
          user_id?: string | null;
          status?: Database["public"]["Enums"]["order_status"];
          ship_name: string;
          ship_phone: string;
          ship_email?: string | null;
          ship_province: string;
          ship_address: string;
          customer_note?: string | null;
          shipping_method: Database["public"]["Enums"]["shipping_method"];
          tracking_number?: string | null;
          subtotal: number;
          shipping_fee?: number;
          insurance_fee?: number;
          total: number;
          payment_method?: Database["public"]["Enums"]["payment_method"];
          payment_status?: Database["public"]["Enums"]["payment_status"];
          paid_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: number;
          order_code?: string;
          user_id?: string | null;
          status?: Database["public"]["Enums"]["order_status"];
          ship_name?: string;
          ship_phone?: string;
          ship_email?: string | null;
          ship_province?: string;
          ship_address?: string;
          customer_note?: string | null;
          shipping_method?: Database["public"]["Enums"]["shipping_method"];
          tracking_number?: string | null;
          subtotal?: number;
          shipping_fee?: number;
          insurance_fee?: number;
          total?: number;
          payment_method?: Database["public"]["Enums"]["payment_method"];
          payment_status?: Database["public"]["Enums"]["payment_status"];
          paid_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "orders_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      order_items: {
        Row: {
          id: number;
          order_id: number;
          listing_id: string;
          product_id: string;
          product_name: string;
          spec: string;
          condition: Database["public"]["Enums"]["card_condition"] | null;
          grade_label: string | null;
          unit_price: number;
          quantity: number;
        };
        Insert: {
          id?: number;
          order_id: number;
          listing_id: string;
          product_id: string;
          product_name: string;
          spec: string;
          condition?: Database["public"]["Enums"]["card_condition"] | null;
          grade_label?: string | null;
          unit_price: number;
          quantity: number;
        };
        Update: {
          id?: number;
          order_id?: number;
          listing_id?: string;
          product_id?: string;
          product_name?: string;
          spec?: string;
          condition?: Database["public"]["Enums"]["card_condition"] | null;
          grade_label?: string | null;
          unit_price?: number;
          quantity?: number;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_listing_id_fkey";
            columns: ["listing_id"];
            isOneToOne: false;
            referencedRelation: "listings";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_product_id_fkey";
            columns: ["product_id"];
            isOneToOne: false;
            referencedRelation: "products";
            referencedColumns: ["id"];
          },
        ];
      };
      order_events: {
        Row: {
          id: number;
          order_id: number;
          status: Database["public"]["Enums"]["order_status"];
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: number;
          order_id: number;
          status: Database["public"]["Enums"]["order_status"];
          note?: string | null;
          created_at?: string;
        };
        Update: {
          id?: number;
          order_id?: number;
          status?: Database["public"]["Enums"]["order_status"];
          note?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "order_events_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
      order_code_counters: {
        Row: { day: string; last_number: number };
        Insert: { day: string; last_number: number };
        Update: { day?: string; last_number?: number };
        Relationships: [];
      };
      inventory_transactions: {
        Row: {
          id: number;
          listing_id: string;
          type: Database["public"]["Enums"]["inv_txn_type"];
          quantity: number;
          unit_cost: number | null;
          order_id: number | null;
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: number;
          listing_id: string;
          type: Database["public"]["Enums"]["inv_txn_type"];
          quantity: number;
          unit_cost?: number | null;
          order_id?: number | null;
          note?: string | null;
          created_at?: string;
        };
        Update: {
          id?: number;
          listing_id?: string;
          type?: Database["public"]["Enums"]["inv_txn_type"];
          quantity?: number;
          unit_cost?: number | null;
          order_id?: number | null;
          note?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "inventory_transactions_listing_id_fkey";
            columns: ["listing_id"];
            isOneToOne: false;
            referencedRelation: "listings";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "inventory_transactions_order_id_fkey";
            columns: ["order_id"];
            isOneToOne: false;
            referencedRelation: "orders";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      /** Chỉ đọc được bằng khóa secret (service_role). */
      user_overview: {
        Row: {
          id: string;
          full_name: string | null;
          email: string | null;
          phone: string | null;
          address: string | null;
          role: Database["public"]["Enums"]["user_role"];
          status: "active" | "unverified" | "locked";
          sign_up_method: string;
          marketing_opt_in: boolean;
          note: string | null;
          order_count: number;
          total_spent: number;
          created_at: string;
          last_sign_in_at: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      is_staff: { Args: never; Returns: boolean };
      /** Chỉ service_role. Trả về mã đơn. Tham số: xem comment ở sql/tcg_shop_schema.sql phần 6. */
      place_order: { Args: { p_order: Json }; Returns: string };
      /** Chỉ service_role. */
      change_order_status: {
        Args: {
          p_code: string;
          p_status: Database["public"]["Enums"]["order_status"];
          p_note?: string | null;
          p_tracking?: string | null;
        };
        Returns: undefined;
      };
      /** Chỉ service_role. */
      set_payment_status: {
        Args: { p_code: string; p_status: Database["public"]["Enums"]["payment_status"] };
        Returns: undefined;
      };
      /** Chỉ service_role, các hàm dưới đây nằm trong sql/product_admin.sql. Trả về id sản phẩm. */
      save_product: { Args: { p_product: Json }; Returns: string };
      save_listing: {
        Args: {
          p_product_id: string;
          p_condition: Database["public"]["Enums"]["card_condition"] | null;
          p_price: number;
          p_is_active: boolean;
        };
        Returns: undefined;
      };
      adjust_stock: {
        Args: {
          p_product_id: string;
          p_listing_id: string;
          p_type: string;
          p_quantity: number;
          p_unit_cost?: number | null;
          p_note?: string | null;
        };
        Returns: undefined;
      };
      /** Chỉ service_role, hai hàm dưới đây nằm trong sql/security.sql. false: đã quá số lần. */
      hit_rate_limit: { Args: { p_key: string; p_limit: number; p_window_seconds: number }; Returns: boolean };
      place_order_guarded: { Args: { p_order: Json; p_client: string | null }; Returns: string };
      set_product_active: { Args: { p_product_id: string; p_is_active: boolean }; Returns: undefined };
    };
    Enums: {
      card_condition: "NM" | "LP" | "MP" | "HP" | "DMG";
      card_language: "EN" | "JP" | "VN" | "CN";
      card_finish: "normal" | "holo" | "reverse-holo";
      product_category: "single" | "sealed" | "graded" | "accessory";
      grading_company: "PSA" | "BGS" | "CGC";
      inv_txn_type: "purchase" | "sale" | "return" | "adjustment" | "break_out" | "break_in";
      user_role: "customer" | "staff" | "admin";
      order_status: "pending" | "packing" | "shipping" | "delivered" | "cancelled" | "returned";
      payment_status: "unpaid" | "paid" | "refunded";
      payment_method: "cod" | "vietqr" | "vnpay" | "momo" | "zalopay";
      shipping_method: "ghn" | "ghtk" | "viettel-post";
    };
    CompositeTypes: { [_ in never]: never };
  };
};

// ---- Helper ngắn gọn cho repository / mapper

type PublicSchema = Database["public"];

/** Một dòng của bảng: TableRow<"products">. */
export type TableRow<T extends keyof PublicSchema["Tables"]> = PublicSchema["Tables"][T]["Row"];

/** Một dòng của view: ViewRow<"user_overview">. */
export type ViewRow<T extends keyof PublicSchema["Views"]> = PublicSchema["Views"][T]["Row"];

/** Giá trị enum: DbEnum<"order_status">. */
export type DbEnum<T extends keyof PublicSchema["Enums"]> = PublicSchema["Enums"][T];
