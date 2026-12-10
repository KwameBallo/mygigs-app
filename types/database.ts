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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      ads: {
        Row: {
          active: boolean
          brand_name: string
          created_at: string
          created_by: string | null
          ends_at: string | null
          id: string
          image_url: string | null
          placement: Database["public"]["Enums"]["ad_placement"]
          starts_at: string | null
          target_url: string | null
          title: string | null
          updated_at: string
          weight: number
        }
        Insert: {
          active?: boolean
          brand_name: string
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          id?: string
          image_url?: string | null
          placement?: Database["public"]["Enums"]["ad_placement"]
          starts_at?: string | null
          target_url?: string | null
          title?: string | null
          updated_at?: string
          weight?: number
        }
        Update: {
          active?: boolean
          brand_name?: string
          created_at?: string
          created_by?: string | null
          ends_at?: string | null
          id?: string
          image_url?: string | null
          placement?: Database["public"]["Enums"]["ad_placement"]
          starts_at?: string | null
          target_url?: string | null
          title?: string | null
          updated_at?: string
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "ads_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_alerts: {
        Row: {
          agent: string
          detail: string | null
          first_seen_at: string
          id: string
          key: string
          last_seen_at: string
          level: Database["public"]["Enums"]["agent_alert_level"]
          notified_at: string | null
          resolve_note: string | null
          resolved_at: string | null
          resolved_by: string | null
          seen_count: number
          target_id: string | null
          target_type: string | null
          title: string
        }
        Insert: {
          agent: string
          detail?: string | null
          first_seen_at?: string
          id?: string
          key: string
          last_seen_at?: string
          level?: Database["public"]["Enums"]["agent_alert_level"]
          notified_at?: string | null
          resolve_note?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          seen_count?: number
          target_id?: string | null
          target_type?: string | null
          title: string
        }
        Update: {
          agent?: string
          detail?: string | null
          first_seen_at?: string
          id?: string
          key?: string
          last_seen_at?: string
          level?: Database["public"]["Enums"]["agent_alert_level"]
          notified_at?: string | null
          resolve_note?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          seen_count?: number
          target_id?: string | null
          target_type?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_alerts_agent_fkey"
            columns: ["agent"]
            isOneToOne: false
            referencedRelation: "agent_settings"
            referencedColumns: ["agent"]
          },
        ]
      }
      agent_runs: {
        Row: {
          agent: string
          ai_cost_eur: number
          error: string | null
          finished_at: string | null
          id: string
          items_acted: number
          items_seen: number
          meta: Json
          ok: boolean | null
          started_at: string
        }
        Insert: {
          agent: string
          ai_cost_eur?: number
          error?: string | null
          finished_at?: string | null
          id?: string
          items_acted?: number
          items_seen?: number
          meta?: Json
          ok?: boolean | null
          started_at?: string
        }
        Update: {
          agent?: string
          ai_cost_eur?: number
          error?: string | null
          finished_at?: string | null
          id?: string
          items_acted?: number
          items_seen?: number
          meta?: Json
          ok?: boolean | null
          started_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_runs_agent_fkey"
            columns: ["agent"]
            isOneToOne: false
            referencedRelation: "agent_settings"
            referencedColumns: ["agent"]
          },
        ]
      }
      agent_settings: {
        Row: {
          agent: string
          config: Json
          display_name: string
          enabled: boolean
          max_actions: number
          role_label: string
          schedule: string | null
          updated_at: string
        }
        Insert: {
          agent: string
          config?: Json
          display_name: string
          enabled?: boolean
          max_actions?: number
          role_label?: string
          schedule?: string | null
          updated_at?: string
        }
        Update: {
          agent?: string
          config?: Json
          display_name?: string
          enabled?: boolean
          max_actions?: number
          role_label?: string
          schedule?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      artist_availability: {
        Row: {
          artist_id: string
          date: string
          end_time: string | null
          id: string
          start_time: string | null
          status: Database["public"]["Enums"]["availability_status"]
        }
        Insert: {
          artist_id: string
          date: string
          end_time?: string | null
          id?: string
          start_time?: string | null
          status?: Database["public"]["Enums"]["availability_status"]
        }
        Update: {
          artist_id?: string
          date?: string
          end_time?: string | null
          id?: string
          start_time?: string | null
          status?: Database["public"]["Enums"]["availability_status"]
        }
        Relationships: [
          {
            foreignKeyName: "artist_availability_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      artist_billing: {
        Row: {
          artist_id: string
          invoice_address: string | null
          invoice_name: string | null
          is_vat_registered: boolean
          kvk_number: string | null
          payout_holder: string | null
          payout_iban: string | null
          updated_at: string
          vat_number: string | null
        }
        Insert: {
          artist_id: string
          invoice_address?: string | null
          invoice_name?: string | null
          is_vat_registered?: boolean
          kvk_number?: string | null
          payout_holder?: string | null
          payout_iban?: string | null
          updated_at?: string
          vat_number?: string | null
        }
        Update: {
          artist_id?: string
          invoice_address?: string | null
          invoice_name?: string | null
          is_vat_registered?: boolean
          kvk_number?: string | null
          payout_holder?: string | null
          payout_iban?: string | null
          updated_at?: string
          vat_number?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "artist_billing_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: true
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      artist_genres: {
        Row: {
          artist_id: string
          genre_id: number
        }
        Insert: {
          artist_id: string
          genre_id: number
        }
        Update: {
          artist_id?: string
          genre_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "artist_genres_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "artist_genres_genre_id_fkey"
            columns: ["genre_id"]
            isOneToOne: false
            referencedRelation: "genres"
            referencedColumns: ["id"]
          },
        ]
      }
      artist_media: {
        Row: {
          artist_id: string
          created_at: string
          id: string
          kind: string
          path: string | null
          url: string
        }
        Insert: {
          artist_id: string
          created_at?: string
          id?: string
          kind?: string
          path?: string | null
          url: string
        }
        Update: {
          artist_id?: string
          created_at?: string
          id?: string
          kind?: string
          path?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "artist_media_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      artist_province_rates: {
        Row: {
          artist_id: string
          gage: number
          id: string
          province: string
        }
        Insert: {
          artist_id: string
          gage: number
          id?: string
          province: string
        }
        Update: {
          artist_id?: string
          gage?: number
          id?: string
          province?: string
        }
        Relationships: [
          {
            foreignKeyName: "artist_province_rates_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      artists: {
        Row: {
          act_type: Database["public"]["Enums"]["act_type"]
          auto_accept: boolean
          avatar_blur: string | null
          avatar_updated_at: string | null
          avatar_url: string | null
          avatar_variants: Json | null
          base_gage: number
          bio: string | null
          bookings_30d: number
          can_receive_payments: boolean
          created_at: string
          equipment: string | null
          equipment_items: string[]
          equipment_prices: Json
          genre_id: number | null
          has_light: boolean
          has_sound: boolean
          home_city: string | null
          id: string
          instagram_followers: number
          instagram_handle: string | null
          instagram_url: string | null
          lat: number | null
          lng: number | null
          mixcloud_url: string | null
          mollie_organization_id: string | null
          onboarding_checked_at: string | null
          onboarding_status: string | null
          online: boolean
          province: string | null
          rating: number
          response_minutes: number | null
          reviews_count: number
          rules_accepted_at: string | null
          rules_version: number | null
          soundcloud_url: string | null
          spotify_followers: number
          spotify_url: string | null
          stage_name: string
          tiktok_followers: number
          tiktok_handle: string | null
          tiktok_url: string | null
          total_bookings: number
          updated_at: string
          user_id: string | null
          verified: boolean
        }
        Insert: {
          act_type?: Database["public"]["Enums"]["act_type"]
          auto_accept?: boolean
          avatar_blur?: string | null
          avatar_updated_at?: string | null
          avatar_url?: string | null
          avatar_variants?: Json | null
          base_gage?: number
          bio?: string | null
          bookings_30d?: number
          can_receive_payments?: boolean
          created_at?: string
          equipment?: string | null
          equipment_items?: string[]
          equipment_prices?: Json
          genre_id?: number | null
          has_light?: boolean
          has_sound?: boolean
          home_city?: string | null
          id?: string
          instagram_followers?: number
          instagram_handle?: string | null
          instagram_url?: string | null
          lat?: number | null
          lng?: number | null
          mixcloud_url?: string | null
          mollie_organization_id?: string | null
          onboarding_checked_at?: string | null
          onboarding_status?: string | null
          online?: boolean
          province?: string | null
          rating?: number
          response_minutes?: number | null
          reviews_count?: number
          rules_accepted_at?: string | null
          rules_version?: number | null
          soundcloud_url?: string | null
          spotify_followers?: number
          spotify_url?: string | null
          stage_name: string
          tiktok_followers?: number
          tiktok_handle?: string | null
          tiktok_url?: string | null
          total_bookings?: number
          updated_at?: string
          user_id?: string | null
          verified?: boolean
        }
        Update: {
          act_type?: Database["public"]["Enums"]["act_type"]
          auto_accept?: boolean
          avatar_blur?: string | null
          avatar_updated_at?: string | null
          avatar_url?: string | null
          avatar_variants?: Json | null
          base_gage?: number
          bio?: string | null
          bookings_30d?: number
          can_receive_payments?: boolean
          created_at?: string
          equipment?: string | null
          equipment_items?: string[]
          equipment_prices?: Json
          genre_id?: number | null
          has_light?: boolean
          has_sound?: boolean
          home_city?: string | null
          id?: string
          instagram_followers?: number
          instagram_handle?: string | null
          instagram_url?: string | null
          lat?: number | null
          lng?: number | null
          mixcloud_url?: string | null
          mollie_organization_id?: string | null
          onboarding_checked_at?: string | null
          onboarding_status?: string | null
          online?: boolean
          province?: string | null
          rating?: number
          response_minutes?: number | null
          reviews_count?: number
          rules_accepted_at?: string | null
          rules_version?: number | null
          soundcloud_url?: string | null
          spotify_followers?: number
          spotify_url?: string | null
          stage_name?: string
          tiktok_followers?: number
          tiktok_handle?: string | null
          tiktok_url?: string | null
          total_bookings?: number
          updated_at?: string
          user_id?: string | null
          verified?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "artists_genre_id_fkey"
            columns: ["genre_id"]
            isOneToOne: false
            referencedRelation: "genres"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "artists_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          id: number
          metadata: Json | null
          target_id: string | null
          target_type: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          id?: never
          metadata?: Json | null
          target_id?: string | null
          target_type?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          id?: never
          metadata?: Json | null
          target_id?: string | null
          target_type?: string | null
        }
        Relationships: []
      }
      bookings: {
        Row: {
          address: string | null
          address_verified: boolean
          artist_id: string
          auto_declined_at: string | null
          booker_confirmed_at: string | null
          booker_id: string
          booking_type: Database["public"]["Enums"]["booking_type"]
          cancel_notice_hours: number | null
          cancel_reason: string | null
          cancel_reason_code: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          checkin_accuracy_m: number | null
          checkin_at: string | null
          checkin_distance_m: number | null
          checkin_lat: number | null
          checkin_lng: number | null
          checkin_verified: boolean
          city: string | null
          company_name: string | null
          created_at: string
          end_time: string | null
          enroute_at: string | null
          equipment_items: Json
          eta: string | null
          event_date: string
          gage: number
          hours: number
          id: string
          invoice_email: string | null
          is_public: boolean
          lat: number | null
          lng: number | null
          message: string | null
          nudge_24h_at: string | null
          nudge_4h_at: string | null
          occasion: string | null
          postal_code: string | null
          reminder_24_at: string | null
          reminder_3_at: string | null
          reminder_48_at: string | null
          reminder_sent_at: string | null
          review_request_sent_at: string | null
          service_fee: number
          shortlist_id: string | null
          start_time: string | null
          status: Database["public"]["Enums"]["booking_status"]
          total: number
          updated_at: string
          vat_number: string | null
          venue_name: string | null
        }
        Insert: {
          address?: string | null
          address_verified?: boolean
          artist_id: string
          auto_declined_at?: string | null
          booker_confirmed_at?: string | null
          booker_id: string
          booking_type?: Database["public"]["Enums"]["booking_type"]
          cancel_notice_hours?: number | null
          cancel_reason?: string | null
          cancel_reason_code?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          checkin_accuracy_m?: number | null
          checkin_at?: string | null
          checkin_distance_m?: number | null
          checkin_lat?: number | null
          checkin_lng?: number | null
          checkin_verified?: boolean
          city?: string | null
          company_name?: string | null
          created_at?: string
          end_time?: string | null
          enroute_at?: string | null
          equipment_items?: Json
          eta?: string | null
          event_date: string
          gage: number
          hours?: number
          id?: string
          invoice_email?: string | null
          is_public?: boolean
          lat?: number | null
          lng?: number | null
          message?: string | null
          nudge_24h_at?: string | null
          nudge_4h_at?: string | null
          occasion?: string | null
          postal_code?: string | null
          reminder_24_at?: string | null
          reminder_3_at?: string | null
          reminder_48_at?: string | null
          reminder_sent_at?: string | null
          review_request_sent_at?: string | null
          service_fee: number
          shortlist_id?: string | null
          start_time?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
          total: number
          updated_at?: string
          vat_number?: string | null
          venue_name?: string | null
        }
        Update: {
          address?: string | null
          address_verified?: boolean
          artist_id?: string
          auto_declined_at?: string | null
          booker_confirmed_at?: string | null
          booker_id?: string
          booking_type?: Database["public"]["Enums"]["booking_type"]
          cancel_notice_hours?: number | null
          cancel_reason?: string | null
          cancel_reason_code?: string | null
          cancelled_at?: string | null
          cancelled_by?: string | null
          checkin_accuracy_m?: number | null
          checkin_at?: string | null
          checkin_distance_m?: number | null
          checkin_lat?: number | null
          checkin_lng?: number | null
          checkin_verified?: boolean
          city?: string | null
          company_name?: string | null
          created_at?: string
          end_time?: string | null
          enroute_at?: string | null
          equipment_items?: Json
          eta?: string | null
          event_date?: string
          gage?: number
          hours?: number
          id?: string
          invoice_email?: string | null
          is_public?: boolean
          lat?: number | null
          lng?: number | null
          message?: string | null
          nudge_24h_at?: string | null
          nudge_4h_at?: string | null
          occasion?: string | null
          postal_code?: string | null
          reminder_24_at?: string | null
          reminder_3_at?: string | null
          reminder_48_at?: string | null
          reminder_sent_at?: string | null
          review_request_sent_at?: string | null
          service_fee?: number
          shortlist_id?: string | null
          start_time?: string | null
          status?: Database["public"]["Enums"]["booking_status"]
          total?: number
          updated_at?: string
          vat_number?: string | null
          venue_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_booker_id_fkey"
            columns: ["booker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_flags: {
        Row: {
          conversation_id: string | null
          counterparty_id: string | null
          created_at: string
          id: string
          reason: string
          sender_id: string | null
          snippet: string | null
        }
        Insert: {
          conversation_id?: string | null
          counterparty_id?: string | null
          created_at?: string
          id?: string
          reason: string
          sender_id?: string | null
          snippet?: string | null
        }
        Update: {
          conversation_id?: string | null
          counterparty_id?: string | null
          created_at?: string
          id?: string
          reason?: string
          sender_id?: string | null
          snippet?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "chat_flags_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_flags_counterparty_id_fkey"
            columns: ["counterparty_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "chat_flags_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      clubs: {
        Row: {
          address: string | null
          capacity: number | null
          city: string | null
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          lat: number | null
          lng: number | null
          name: string
          updated_at: string
          user_id: string | null
          website_url: string | null
        }
        Insert: {
          address?: string | null
          capacity?: number | null
          city?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          lat?: number | null
          lng?: number | null
          name: string
          updated_at?: string
          user_id?: string | null
          website_url?: string | null
        }
        Update: {
          address?: string | null
          capacity?: number | null
          city?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          lat?: number | null
          lng?: number | null
          name?: string
          updated_at?: string
          user_id?: string | null
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "clubs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          artist_id: string
          booker_id: string
          booking_id: string | null
          created_at: string
          flag_reason: string | null
          flagged: boolean
          flagged_at: string | null
          id: string
        }
        Insert: {
          artist_id: string
          booker_id: string
          booking_id?: string | null
          created_at?: string
          flag_reason?: string | null
          flagged?: boolean
          flagged_at?: string | null
          id?: string
        }
        Update: {
          artist_id?: string
          booker_id?: string
          booking_id?: string | null
          created_at?: string
          flag_reason?: string | null
          flagged?: boolean
          flagged_at?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "conversations_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_booker_id_fkey"
            columns: ["booker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      device_push_tokens: {
        Row: {
          created_at: string
          id: string
          platform: string
          token: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          platform: string
          token: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          platform?: string
          token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      dj_applications: {
        Row: {
          created_at: string
          id: number
          motivation: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: never
          motivation?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: never
          motivation?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      dj_leads: {
        Row: {
          advice_level: string | null
          advice_text: string | null
          advised_at: string | null
          artist_id: string | null
          base_gage: number | null
          bio: string | null
          claim_expires_at: string | null
          claim_sent_at: string | null
          claim_token_hash: string | null
          claimed_at: string | null
          created_at: string
          email: string | null
          extracted_at: string | null
          extracted_by: string | null
          genres: string[]
          home_city: string | null
          id: string
          instagram_handle: string | null
          mixcloud_url: string | null
          photo_blur: string | null
          photo_consent_at: string | null
          photo_paths: Json | null
          raw_from: string | null
          raw_subject: string | null
          raw_text: string | null
          received_at: string
          reject_reason: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          self_submitted: boolean
          soundcloud_url: string | null
          source: Database["public"]["Enums"]["dj_lead_source"]
          source_note: string | null
          spotify_url: string | null
          stage_name: string | null
          status: Database["public"]["Enums"]["dj_lead_status"]
          updated_at: string
          website_url: string | null
        }
        Insert: {
          advice_level?: string | null
          advice_text?: string | null
          advised_at?: string | null
          artist_id?: string | null
          base_gage?: number | null
          bio?: string | null
          claim_expires_at?: string | null
          claim_sent_at?: string | null
          claim_token_hash?: string | null
          claimed_at?: string | null
          created_at?: string
          email?: string | null
          extracted_at?: string | null
          extracted_by?: string | null
          genres?: string[]
          home_city?: string | null
          id?: string
          instagram_handle?: string | null
          mixcloud_url?: string | null
          photo_blur?: string | null
          photo_consent_at?: string | null
          photo_paths?: Json | null
          raw_from?: string | null
          raw_subject?: string | null
          raw_text?: string | null
          received_at?: string
          reject_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          self_submitted?: boolean
          soundcloud_url?: string | null
          source: Database["public"]["Enums"]["dj_lead_source"]
          source_note?: string | null
          spotify_url?: string | null
          stage_name?: string | null
          status?: Database["public"]["Enums"]["dj_lead_status"]
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          advice_level?: string | null
          advice_text?: string | null
          advised_at?: string | null
          artist_id?: string | null
          base_gage?: number | null
          bio?: string | null
          claim_expires_at?: string | null
          claim_sent_at?: string | null
          claim_token_hash?: string | null
          claimed_at?: string | null
          created_at?: string
          email?: string | null
          extracted_at?: string | null
          extracted_by?: string | null
          genres?: string[]
          home_city?: string | null
          id?: string
          instagram_handle?: string | null
          mixcloud_url?: string | null
          photo_blur?: string | null
          photo_consent_at?: string | null
          photo_paths?: Json | null
          raw_from?: string | null
          raw_subject?: string | null
          raw_text?: string | null
          received_at?: string
          reject_reason?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          self_submitted?: boolean
          soundcloud_url?: string | null
          source?: Database["public"]["Enums"]["dj_lead_source"]
          source_note?: string | null
          spotify_url?: string | null
          stage_name?: string | null
          status?: Database["public"]["Enums"]["dj_lead_status"]
          updated_at?: string
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "dj_leads_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      dj_monthly_recap: {
        Row: {
          artist_id: string
          period: string
          sent_at: string
        }
        Insert: {
          artist_id: string
          period: string
          sent_at?: string
        }
        Update: {
          artist_id?: string
          period?: string
          sent_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "dj_monthly_recap_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      dj_posts: {
        Row: {
          artist_id: string
          author_id: string
          body: string | null
          booking_id: string | null
          created_at: string
          event_date: string | null
          id: string
          image_path: string | null
          image_url: string | null
          kind: string
          location: string | null
          media_kind: string
        }
        Insert: {
          artist_id: string
          author_id: string
          body?: string | null
          booking_id?: string | null
          created_at?: string
          event_date?: string | null
          id?: string
          image_path?: string | null
          image_url?: string | null
          kind?: string
          location?: string | null
          media_kind?: string
        }
        Update: {
          artist_id?: string
          author_id?: string
          body?: string | null
          booking_id?: string | null
          created_at?: string
          event_date?: string | null
          id?: string
          image_path?: string | null
          image_url?: string | null
          kind?: string
          location?: string | null
          media_kind?: string
        }
        Relationships: [
          {
            foreignKeyName: "dj_posts_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dj_posts_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      event_artists: {
        Row: {
          artist_id: string
          created_at: string
          event_id: string
          sort_order: number
        }
        Insert: {
          artist_id: string
          created_at?: string
          event_id: string
          sort_order?: number
        }
        Update: {
          artist_id?: string
          created_at?: string
          event_id?: string
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "event_artists_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "event_artists_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "events"
            referencedColumns: ["id"]
          },
        ]
      }
      events: {
        Row: {
          city: string | null
          club_id: string | null
          created_at: string
          description: string | null
          end_time: string | null
          event_date: string
          flyer_url: string | null
          genre_id: number | null
          id: string
          min_age: number | null
          organizer_id: string | null
          published: boolean
          start_time: string | null
          ticket_price: number | null
          ticket_url: string | null
          title: string
          updated_at: string
        }
        Insert: {
          city?: string | null
          club_id?: string | null
          created_at?: string
          description?: string | null
          end_time?: string | null
          event_date: string
          flyer_url?: string | null
          genre_id?: number | null
          id?: string
          min_age?: number | null
          organizer_id?: string | null
          published?: boolean
          start_time?: string | null
          ticket_price?: number | null
          ticket_url?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          city?: string | null
          club_id?: string | null
          created_at?: string
          description?: string | null
          end_time?: string | null
          event_date?: string
          flyer_url?: string | null
          genre_id?: number | null
          id?: string
          min_age?: number | null
          organizer_id?: string | null
          published?: boolean
          start_time?: string | null
          ticket_price?: number | null
          ticket_url?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_club_id_fkey"
            columns: ["club_id"]
            isOneToOne: false
            referencedRelation: "clubs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_genre_id_fkey"
            columns: ["genre_id"]
            isOneToOne: false
            referencedRelation: "genres"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_organizer_id_fkey"
            columns: ["organizer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      favorites: {
        Row: {
          artist_id: string
          booker_id: string
          created_at: string
          id: string
        }
        Insert: {
          artist_id: string
          booker_id: string
          created_at?: string
          id?: string
        }
        Update: {
          artist_id?: string
          booker_id?: string
          created_at?: string
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favorites_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "favorites_booker_id_fkey"
            columns: ["booker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      genres: {
        Row: {
          id: number
          name: string
          slug: string
        }
        Insert: {
          id?: number
          name: string
          slug: string
        }
        Update: {
          id?: number
          name?: string
          slug?: string
        }
        Relationships: []
      }
      invoice_counters: {
        Row: {
          scope: string
          seq: number
          year: number
        }
        Insert: {
          scope: string
          seq?: number
          year: number
        }
        Update: {
          scope?: string
          seq?: number
          year?: number
        }
        Relationships: []
      }
      invoices: {
        Row: {
          artist_id: string | null
          booker_id: string | null
          booking_id: string | null
          created_at: string
          description: string
          gross: number
          id: string
          issued_at: string
          issuer_address: string | null
          issuer_kvk: string | null
          issuer_name: string
          issuer_vat: string | null
          kind: Database["public"]["Enums"]["invoice_kind"]
          line_items: Json | null
          net: number
          number: string
          recipient_address: string | null
          recipient_name: string
          recipient_vat: string | null
          vat_amount: number
          vat_note: string | null
          vat_rate: number
        }
        Insert: {
          artist_id?: string | null
          booker_id?: string | null
          booking_id?: string | null
          created_at?: string
          description: string
          gross: number
          id?: string
          issued_at?: string
          issuer_address?: string | null
          issuer_kvk?: string | null
          issuer_name: string
          issuer_vat?: string | null
          kind: Database["public"]["Enums"]["invoice_kind"]
          line_items?: Json | null
          net: number
          number: string
          recipient_address?: string | null
          recipient_name: string
          recipient_vat?: string | null
          vat_amount?: number
          vat_note?: string | null
          vat_rate?: number
        }
        Update: {
          artist_id?: string | null
          booker_id?: string | null
          booking_id?: string | null
          created_at?: string
          description?: string
          gross?: number
          id?: string
          issued_at?: string
          issuer_address?: string | null
          issuer_kvk?: string | null
          issuer_name?: string
          issuer_vat?: string | null
          kind?: Database["public"]["Enums"]["invoice_kind"]
          line_items?: Json | null
          net?: number
          number?: string
          recipient_address?: string | null
          recipient_name?: string
          recipient_vat?: string | null
          vat_amount?: number
          vat_note?: string | null
          vat_rate?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoices_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_booker_id_fkey"
            columns: ["booker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          body: string
          conversation_id: string
          created_at: string
          id: string
          read_at: string | null
          sender_id: string
        }
        Insert: {
          body: string
          conversation_id: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_id: string
        }
        Update: {
          body?: string
          conversation_id?: string
          created_at?: string
          id?: string
          read_at?: string | null
          sender_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      mollie_connections: {
        Row: {
          artist_id: string
          connected_at: string
          last_refresh_at: string | null
          refresh_token: string
          scopes: string | null
        }
        Insert: {
          artist_id: string
          connected_at?: string
          last_refresh_at?: string | null
          refresh_token: string
          scopes?: string | null
        }
        Update: {
          artist_id?: string
          connected_at?: string
          last_refresh_at?: string | null
          refresh_token?: string
          scopes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mollie_connections_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: true
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          booking_id: string
          created_at: string
          currency: string
          id: string
          paid_at: string | null
          provider: string | null
          provider_payment_id: string | null
          provider_ref: string | null
          provider_status: string | null
          route_id: string | null
          status: Database["public"]["Enums"]["payment_status"]
        }
        Insert: {
          amount: number
          booking_id: string
          created_at?: string
          currency?: string
          id?: string
          paid_at?: string | null
          provider?: string | null
          provider_payment_id?: string | null
          provider_ref?: string | null
          provider_status?: string | null
          route_id?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
        }
        Update: {
          amount?: number
          booking_id?: string
          created_at?: string
          currency?: string
          id?: string
          paid_at?: string | null
          provider?: string | null
          provider_payment_id?: string | null
          provider_ref?: string | null
          provider_status?: string | null
          route_id?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
        }
        Relationships: [
          {
            foreignKeyName: "payments_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      payouts: {
        Row: {
          amount: number
          artist_id: string
          booking_id: string | null
          created_at: string
          fail_reason: string | null
          id: string
          paid_at: string | null
          payout_method: string | null
          provider_transfer_id: string | null
          routed_at: string | null
          status: Database["public"]["Enums"]["payout_status"]
        }
        Insert: {
          amount: number
          artist_id: string
          booking_id?: string | null
          created_at?: string
          fail_reason?: string | null
          id?: string
          paid_at?: string | null
          payout_method?: string | null
          provider_transfer_id?: string | null
          routed_at?: string | null
          status?: Database["public"]["Enums"]["payout_status"]
        }
        Update: {
          amount?: number
          artist_id?: string
          booking_id?: string | null
          created_at?: string
          fail_reason?: string | null
          id?: string
          paid_at?: string | null
          payout_method?: string | null
          provider_transfer_id?: string | null
          routed_at?: string | null
          status?: Database["public"]["Enums"]["payout_status"]
        }
        Relationships: [
          {
            foreignKeyName: "payouts_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payouts_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          city: string | null
          company: string | null
          company_name: string | null
          created_at: string
          email: string | null
          email_opt_out: boolean
          flag_count: number
          flagged: boolean
          full_name: string | null
          gender: string | null
          id: string
          invoice_address: string | null
          invoice_email: string | null
          phone: string | null
          pref_budget: number | null
          pref_date: string | null
          pref_genre_id: number | null
          pref_province: string | null
          prefs_set: boolean
          role: Database["public"]["Enums"]["user_role"]
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_current_period_end: string | null
          subscription_plan: string | null
          subscription_status: Database["public"]["Enums"]["subscription_status"]
          subscription_trial_end: string | null
          updated_at: string
          vat_number: string | null
        }
        Insert: {
          avatar_url?: string | null
          city?: string | null
          company?: string | null
          company_name?: string | null
          created_at?: string
          email?: string | null
          email_opt_out?: boolean
          flag_count?: number
          flagged?: boolean
          full_name?: string | null
          gender?: string | null
          id: string
          invoice_address?: string | null
          invoice_email?: string | null
          phone?: string | null
          pref_budget?: number | null
          pref_date?: string | null
          pref_genre_id?: number | null
          pref_province?: string | null
          prefs_set?: boolean
          role?: Database["public"]["Enums"]["user_role"]
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_current_period_end?: string | null
          subscription_plan?: string | null
          subscription_status?: Database["public"]["Enums"]["subscription_status"]
          subscription_trial_end?: string | null
          updated_at?: string
          vat_number?: string | null
        }
        Update: {
          avatar_url?: string | null
          city?: string | null
          company?: string | null
          company_name?: string | null
          created_at?: string
          email?: string | null
          email_opt_out?: boolean
          flag_count?: number
          flagged?: boolean
          full_name?: string | null
          gender?: string | null
          id?: string
          invoice_address?: string | null
          invoice_email?: string | null
          phone?: string | null
          pref_budget?: number | null
          pref_date?: string | null
          pref_genre_id?: number | null
          pref_province?: string | null
          prefs_set?: boolean
          role?: Database["public"]["Enums"]["user_role"]
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_current_period_end?: string | null
          subscription_plan?: string | null
          subscription_status?: Database["public"]["Enums"]["subscription_status"]
          subscription_trial_end?: string | null
          updated_at?: string
          vat_number?: string | null
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          user_id: string
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      reports: {
        Row: {
          created_at: string
          details: string | null
          id: string
          reason: string
          reported_user_id: string | null
          reporter_id: string
          status: string
          target_id: string | null
          target_type: string
        }
        Insert: {
          created_at?: string
          details?: string | null
          id?: string
          reason: string
          reported_user_id?: string | null
          reporter_id: string
          status?: string
          target_id?: string | null
          target_type: string
        }
        Update: {
          created_at?: string
          details?: string | null
          id?: string
          reason?: string
          reported_user_id?: string | null
          reporter_id?: string
          status?: string
          target_id?: string | null
          target_type?: string
        }
        Relationships: []
      }
      reviews: {
        Row: {
          artist_id: string
          booker_id: string | null
          booking_id: string | null
          comment: string | null
          created_at: string
          id: string
          rating: number
          reviewer_name: string | null
        }
        Insert: {
          artist_id: string
          booker_id?: string | null
          booking_id?: string | null
          comment?: string | null
          created_at?: string
          id?: string
          rating: number
          reviewer_name?: string | null
        }
        Update: {
          artist_id?: string
          booker_id?: string | null
          booking_id?: string | null
          comment?: string | null
          created_at?: string
          id?: string
          rating?: number
          reviewer_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reviews_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_booker_id_fkey"
            columns: ["booker_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reviews_booking_id_fkey"
            columns: ["booking_id"]
            isOneToOne: false
            referencedRelation: "bookings"
            referencedColumns: ["id"]
          },
        ]
      }
      spam_signup_log: {
        Row: {
          email_domain: string
          id: string
          reason: string
          removed_at: string
          signed_up_at: string
        }
        Insert: {
          email_domain: string
          id?: string
          reason?: string
          removed_at?: string
          signed_up_at: string
        }
        Update: {
          email_domain?: string
          id?: string
          reason?: string
          removed_at?: string
          signed_up_at?: string
        }
        Relationships: []
      }
      suppliers: {
        Row: {
          category: Database["public"]["Enums"]["supplier_category"]
          city: string | null
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          day_rate: number | null
          description: string | null
          id: string
          image_url: string | null
          lat: number | null
          lng: number | null
          name: string
          rating: number
          reviews_count: number
          updated_at: string
          user_id: string | null
          website_url: string | null
        }
        Insert: {
          category?: Database["public"]["Enums"]["supplier_category"]
          city?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          day_rate?: number | null
          description?: string | null
          id?: string
          image_url?: string | null
          lat?: number | null
          lng?: number | null
          name: string
          rating?: number
          reviews_count?: number
          updated_at?: string
          user_id?: string | null
          website_url?: string | null
        }
        Update: {
          category?: Database["public"]["Enums"]["supplier_category"]
          city?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          day_rate?: number | null
          description?: string | null
          id?: string
          image_url?: string | null
          lat?: number | null
          lng?: number | null
          name?: string
          rating?: number
          reviews_count?: number
          updated_at?: string
          user_id?: string | null
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "suppliers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_blocks: {
        Row: {
          blocked_id: string
          blocker_id: string
          created_at: string
          id: string
        }
        Insert: {
          blocked_id: string
          blocker_id: string
          created_at?: string
          id?: string
        }
        Update: {
          blocked_id?: string
          blocker_id?: string
          created_at?: string
          id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      bookings_due_for_gig_reminder: {
        Args: { stage_hours: number }
        Returns: {
          artist_id: string
          booker_id: string
          city: string
          id: string
          occasion: string
          starts_at: string
          venue_name: string
        }[]
      }
      bookings_due_for_reminder: {
        Args: never
        Returns: {
          address: string | null
          address_verified: boolean
          artist_id: string
          auto_declined_at: string | null
          booker_confirmed_at: string | null
          booker_id: string
          booking_type: Database["public"]["Enums"]["booking_type"]
          cancel_notice_hours: number | null
          cancel_reason: string | null
          cancel_reason_code: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          checkin_accuracy_m: number | null
          checkin_at: string | null
          checkin_distance_m: number | null
          checkin_lat: number | null
          checkin_lng: number | null
          checkin_verified: boolean
          city: string | null
          company_name: string | null
          created_at: string
          end_time: string | null
          enroute_at: string | null
          equipment_items: Json
          eta: string | null
          event_date: string
          gage: number
          hours: number
          id: string
          invoice_email: string | null
          is_public: boolean
          lat: number | null
          lng: number | null
          message: string | null
          nudge_24h_at: string | null
          nudge_4h_at: string | null
          occasion: string | null
          postal_code: string | null
          reminder_24_at: string | null
          reminder_3_at: string | null
          reminder_48_at: string | null
          reminder_sent_at: string | null
          review_request_sent_at: string | null
          service_fee: number
          shortlist_id: string | null
          start_time: string | null
          status: Database["public"]["Enums"]["booking_status"]
          total: number
          updated_at: string
          vat_number: string | null
          venue_name: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      bookings_due_for_review: {
        Args: never
        Returns: {
          address: string | null
          address_verified: boolean
          artist_id: string
          auto_declined_at: string | null
          booker_confirmed_at: string | null
          booker_id: string
          booking_type: Database["public"]["Enums"]["booking_type"]
          cancel_notice_hours: number | null
          cancel_reason: string | null
          cancel_reason_code: string | null
          cancelled_at: string | null
          cancelled_by: string | null
          checkin_accuracy_m: number | null
          checkin_at: string | null
          checkin_distance_m: number | null
          checkin_lat: number | null
          checkin_lng: number | null
          checkin_verified: boolean
          city: string | null
          company_name: string | null
          created_at: string
          end_time: string | null
          enroute_at: string | null
          equipment_items: Json
          eta: string | null
          event_date: string
          gage: number
          hours: number
          id: string
          invoice_email: string | null
          is_public: boolean
          lat: number | null
          lng: number | null
          message: string | null
          nudge_24h_at: string | null
          nudge_4h_at: string | null
          occasion: string | null
          postal_code: string | null
          reminder_24_at: string | null
          reminder_3_at: string | null
          reminder_48_at: string | null
          reminder_sent_at: string | null
          review_request_sent_at: string | null
          service_fee: number
          shortlist_id: string | null
          start_time: string | null
          status: Database["public"]["Enums"]["booking_status"]
          total: number
          updated_at: string
          vat_number: string | null
          venue_name: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "bookings"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      is_artist_owner: { Args: { a_id: string }; Returns: boolean }
      next_invoice_number: {
        Args: { p_prefix: string; p_scope: string; p_year: number }
        Returns: string
      }
      stale_unconfirmed_users: {
        Args: { older_than_days: number }
        Returns: {
          created_at: string
          id: string
        }[]
      }
    }
    Enums: {
      act_type: "dj" | "band" | "singer" | "mc" | "musician" | "duo" | "other"
      ad_placement: "events_top" | "event_detail" | "discover" | "sidebar"
      agent_alert_level: "info" | "warn" | "critical"
      availability_status: "available" | "booked"
      booking_status:
        | "pending"
        | "accepted"
        | "declined"
        | "cancelled"
        | "completed"
        | "paid"
      booking_type: "prive" | "zakelijk"
      dj_lead_source: "email" | "instagram" | "form" | "manual"
      dj_lead_status: "new" | "reviewing" | "approved" | "rejected" | "claimed"
      invoice_kind: "dj_sale" | "mg_commission"
      payment_status: "pending" | "held" | "released" | "refunded" | "failed"
      payout_status: "scheduled" | "paid" | "failed" | "cancelled"
      subscription_status:
        | "inactive"
        | "trialing"
        | "active"
        | "past_due"
        | "canceled"
      supplier_category:
        | "sound"
        | "light"
        | "stage"
        | "dj_gear"
        | "backline"
        | "other"
      user_role: "booker" | "artist" | "both" | "admin"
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
      act_type: ["dj", "band", "singer", "mc", "musician", "duo", "other"],
      ad_placement: ["events_top", "event_detail", "discover", "sidebar"],
      agent_alert_level: ["info", "warn", "critical"],
      availability_status: ["available", "booked"],
      booking_status: [
        "pending",
        "accepted",
        "declined",
        "cancelled",
        "completed",
        "paid",
      ],
      booking_type: ["prive", "zakelijk"],
      dj_lead_source: ["email", "instagram", "form", "manual"],
      dj_lead_status: ["new", "reviewing", "approved", "rejected", "claimed"],
      invoice_kind: ["dj_sale", "mg_commission"],
      payment_status: ["pending", "held", "released", "refunded", "failed"],
      payout_status: ["scheduled", "paid", "failed", "cancelled"],
      subscription_status: [
        "inactive",
        "trialing",
        "active",
        "past_due",
        "canceled",
      ],
      supplier_category: [
        "sound",
        "light",
        "stage",
        "dj_gear",
        "backline",
        "other",
      ],
      user_role: ["booker", "artist", "both", "admin"],
    },
  },
} as const
