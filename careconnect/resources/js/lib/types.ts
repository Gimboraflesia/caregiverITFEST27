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
