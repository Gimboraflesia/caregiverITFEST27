export type Role = 'seeker' | 'caregiver' | 'admin';
export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';
export type Shift = 'morning' | 'afternoon' | 'evening' | 'night';
export type BookingStatus =
    | 'pending'
    | 'confirmed'
    | 'active'
    | 'completed'
    | 'declined'
    | 'cancelled';

export interface MatchCaregiver {
    skills: string[];
    categories: string[];
    areas: string[];
    availability: Partial<Record<Weekday, Shift[]>>;
    rate: number;
}

export interface MatchRequest {
    category: string;
    needs: string[];
    days: Weekday[];
    shifts: Shift[];
    area: string;
    /** 0 berarti tanpa batas. */
    budgetMax: number;
}

export const WEEKDAYS: Weekday[] = [
    'mon',
    'tue',
    'wed',
    'thu',
    'fri',
    'sat',
    'sun',
];
export const SHIFTS: Shift[] = ['morning', 'afternoon', 'evening', 'night'];
export const CHECK_KINDS = [
    'identity',
    'background',
    'certificate',
    'references',
] as const;
export type CheckKind = (typeof CHECK_KINDS)[number];
export type CheckStatus = 'none' | 'pending' | 'verified' | 'rejected';
export type Availability = Partial<Record<Weekday, Shift[]>>;

export interface Named {
    id: string;
    name_en: string;
    name_id: string;
    icon: string;
}
export interface Category extends Named {
    blurb_en: string;
    blurb_id: string;
    active: boolean;
    needs: string[];
}
export interface Reference {
    areas: { id: string; name: string }[];
    needs: Named[];
    categories: Category[];
}

/** Bentuk dari App\Support\CaregiverView::card. */
export interface Caregiver extends MatchCaregiver {
    id: number;
    display_name: string;
    photo_url: string;
    headline: string;
    years_exp: number;
    languages: string[];
    checks: Partial<Record<CheckKind, CheckStatus>>;
    listed: boolean;
    has_account: boolean;
    rating: number;
    reviews: number;
    accuracy: number;
}
/** Bentuk dari App\Support\CaregiverView::passport. */
export interface Passport extends Caregiver {
    bio: string;
    style: string;
    communication: string;
    routine: string[];
    boundaries: string[];
    certs: [string, string, number][];
    refs: [string, string][];
    recent_reviews: {
        id: number;
        author: string;
        stars: number;
        comment: string;
        created_at: string;
    }[];
}

export interface Assessment {
    category_id: string;
    recipient_name: string;
    recipient_age: number | null;
    relation: string;
    needs: string[];
    recovery_other: string;
    days: Weekday[];
    shifts: Shift[];
    start_time: string | null;
    hours: number;
    weeks: number | null;
    start_date: string | null;
    area_id: string | null;
    address: string | null;
    budget_max: number;
    notes: string;
}

export type PaymentStatus = 'unpaid' | 'cash_due' | 'paid';

/** Bentuk dari App\Support\BookingView::summary. */
export interface Booking {
    id: number;
    code: string;
    seeker_name: string;
    recipient_name: string;
    category_id: string;
    start_date: string;
    days: Weekday[];
    shift: Shift;
    start_time: string;
    hours: number;
    weeks: number;
    area_id: string | null;
    est_cost: number;
    status: BookingStatus;
    payment_status: PaymentStatus;
    created_at: string;
    caregiver: {
        id: number;
        display_name: string;
        photo_url: string;
        has_account: boolean;
    };
}
/** Bentuk dari App\Support\BookingView::detail. */
export interface BookingDetail extends Booking {
    recipient_age: number | null;
    /** Kosong pada pemesanan lama. */
    needs: string[] | null;
    recovery_other: string | null;
    seeker_phone: string;
    address: string;
    notes: string;
    rate: number;
    payment: {
        status: PaymentStatus;
        method: 'transfer' | 'ewallet' | 'cash' | null;
        reference: string | null;
        paid_at: string | null;
    };
    events: BookingEvent[];
    /** Kunjungan tanpa laporan: sudah lewat, dan hari ini atau nanti. Hanya untuk pendamping. */
    visits: { total: number; past: string[]; ahead: string[] } | null;
    can: Record<
        | 'message'
        | 'pay'
        | 'confirmCash'
        | 'readCare'
        | 'previewCare'
        | 'giveFeedback',
        boolean
    >;
}
export interface BookingEvent {
    id: number;
    status: BookingStatus;
    actor_name: string;
    note: string;
    created_at: string;
}
export interface Report {
    id: number;
    report_date: string;
    /** Laporan baru selalu 'care'. Pilihan lain hanya ada di laporan lama. */
    visit_type: 'care' | 'appointment' | 'other';
    mood: number;
    activities: string;
    note: string;
    incident_severity: 'minor' | 'serious' | null;
    incident_text: string;
    has_photo: boolean;
}

export interface Paginated<T> {
    data: T[];
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
    total: number;
}
