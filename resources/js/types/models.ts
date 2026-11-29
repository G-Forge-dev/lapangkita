export type Facility = {
    id: number;
    name: string;
    type: string;
    description: string | null;
    open_hour: number;
    close_hour: number;
    is_active: boolean;
    future_bookings_count?: number;
    created_at: string;
    updated_at: string;
};

export type BookingStatus = 'pending' | 'confirmed' | 'cancelled';

export type Booking = {
    id: number;
    facility_id: number;
    user_id: number;
    date: string;
    start_hour: number;
    end_hour: number;
    status: BookingStatus;
    notes: string | null;
    created_at: string;
    updated_at: string;
    facility?: Pick<Facility, 'id' | 'name' | 'type'>;
    user?: {
        id: number;
        name: string;
        email?: string;
    };
};
