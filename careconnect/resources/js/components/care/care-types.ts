import type { Booking, BookingEvent, BookingStatus, Report } from '@/lib/types';

/** Bentuk dari App\Support\CareRecord. */
export interface Plan {
    version: number;
    recipient_name: string;
    recipient_age: number | null;
    goals: string[];
    updated_by: string;
    updated_at: string;
    acknowledged_by: string | null;
    acknowledged_at: string | null;
}
export interface Related {
    id: number;
    code: string;
    caregiver: string;
    reports: Report[];
    events: BookingEvent[];
    versions: {
        id: number;
        version: number;
        note: string;
        author_name: string;
        created_at: string;
    }[];
    feedback: { comment: string; created_at: string } | null;
}
export const HANDOVER_PARTS = [
    'rhythm',
    'works',
    'avoid',
    'health',
    'family',
    'open_items',
] as const;
export type HandoverPart = (typeof HANDOVER_PARTS)[number];
export type Handover = Record<HandoverPart, string> & {
    id: number;
    booking_id: number;
    reason: string;
    from: string;
    to: string | null;
    acknowledged_at: string | null;
    created_at: string;
    can_acknowledge: boolean;
};
export interface CareProps {
    booking: Booking;
    bookings: {
        id: number;
        recipient_name: string;
        seeker_name: string;
        caregiver: string;
        status: BookingStatus;
    }[];
    plan: Plan | null;
    related: Related[];
    handovers: Handover[];
    can: Record<'editPlan' | 'acknowledgePlan' | 'report', boolean>;
    recipients: { id: number; display_name: string }[];
}
