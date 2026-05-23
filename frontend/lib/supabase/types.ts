export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      tracks: {
        Row: {
          id: string;
          track_name: string;
          description: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          track_name: string;
          description?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          track_name?: string;
          description?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      customers: {
        Row: {
          nic: string;
          full_name: string;
          email: string | null;
          whatsapp_number: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          nic: string;
          full_name: string;
          email?: string | null;
          whatsapp_number?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          nic?: string;
          full_name?: string;
          email?: string | null;
          whatsapp_number?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      bookings: {
        Row: {
          booking_id: string;
          booking_reference: string;
          customer_nic: string;
          booking_date: string;
          number_of_people: number;
          status: "submitted" | "accepted" | "on_hold" | "rejected";
          remarks: string | null;
          total_price: number;
          currency: string;
          accepted_at: string | null;
          accepted_by_admin_id: string | null;
          rejected_at: string | null;
          rejected_by_admin_id: string | null;
          rejection_reason: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          booking_id?: string;
          booking_reference: string;
          customer_nic: string;
          booking_date: string;
          number_of_people: number;
          status?: "submitted" | "accepted" | "on_hold" | "rejected";
          remarks?: string | null;
          total_price: number;
          currency?: string;
          accepted_at?: string | null;
          accepted_by_admin_id?: string | null;
          rejected_at?: string | null;
          rejected_by_admin_id?: string | null;
          rejection_reason?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          booking_id?: string;
          booking_reference?: string;
          customer_nic?: string;
          booking_date?: string;
          number_of_people?: number;
          status?: "submitted" | "accepted" | "on_hold" | "rejected";
          remarks?: string | null;
          total_price?: number;
          currency?: string;
          accepted_at?: string | null;
          accepted_by_admin_id?: string | null;
          rejected_at?: string | null;
          rejected_by_admin_id?: string | null;
          rejection_reason?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      booking_slots: {
        Row: {
          id: string;
          booking_id: string;
          track_id: string;
          slot_date: string;
          start_time: string;
          end_time: string;
          price_at_booking: number;
          slot_status: "active" | "released";
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          booking_id: string;
          track_id: string;
          slot_date: string;
          start_time: string;
          end_time: string;
          price_at_booking: number;
          slot_status?: "active" | "released";
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          booking_id?: string;
          track_id?: string;
          slot_date?: string;
          start_time?: string;
          end_time?: string;
          price_at_booking?: number;
          slot_status?: "active" | "released";
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      booking_payments: {
        Row: {
          id: string;
          booking_id: string;
          payment_method: "payment_proof" | "pay_on_arrival";
          payment_proof_path: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          booking_id: string;
          payment_method: "payment_proof" | "pay_on_arrival";
          payment_proof_path?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          booking_id?: string;
          payment_method?: "payment_proof" | "pay_on_arrival";
          payment_proof_path?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      slot_prices: {
        Row: {
          id: string;
          track_id: string;
          start_time: string;
          end_time: string;
          day_type: string;
          price: number;
          currency: string;
          effective_from: string | null;
          effective_to: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          track_id: string;
          start_time: string;
          end_time: string;
          day_type: string;
          price: number;
          currency?: string;
          effective_from?: string | null;
          effective_to?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          track_id?: string;
          start_time?: string;
          end_time?: string;
          day_type?: string;
          price?: number;
          currency?: string;
          effective_from?: string | null;
          effective_to?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      blocked_slots: {
        Row: {
          id: string;
          track_id: string;
          slot_date: string;
          start_time: string;
          end_time: string;
          reason: string | null;
          created_by_admin_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          track_id: string;
          slot_date: string;
          start_time: string;
          end_time: string;
          reason?: string | null;
          created_by_admin_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          track_id?: string;
          slot_date?: string;
          start_time?: string;
          end_time?: string;
          reason?: string | null;
          created_by_admin_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
  };
}
