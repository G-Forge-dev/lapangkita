<?php

namespace App\Actions\Bookings;

use App\Mail\BookingCancelled;
use App\Mail\BookingConfirmed;
use App\Models\Booking;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;

class TransitionBooking
{
    /**
     * Confirm a pending booking.
     */
    public function confirm(Booking $booking): Booking
    {
        $booking = DB::transaction(function () use ($booking): Booking {
            $booking = Booking::query()->whereKey($booking->getKey())->lockForUpdate()->firstOrFail();

            if ($booking->status !== Booking::STATUS_PENDING) {
                throw ValidationException::withMessages([
                    'status' => 'Hanya booking yang menunggu konfirmasi yang dapat dikonfirmasi.',
                ]);
            }

            $booking->update(['status' => Booking::STATUS_CONFIRMED]);

            return $booking;
        }, attempts: 3);

        Mail::to($booking->user)->queue(new BookingConfirmed($booking));

        return $booking;
    }

    /**
     * Cancel a pending or confirmed booking.
     */
    public function cancel(Booking $booking, User $cancelledBy): Booking
    {
        $booking = DB::transaction(function () use ($booking): Booking {
            $booking = Booking::query()->whereKey($booking->getKey())->lockForUpdate()->firstOrFail();

            if (! in_array($booking->status, [Booking::STATUS_PENDING, Booking::STATUS_CONFIRMED], true)) {
                throw ValidationException::withMessages([
                    'status' => 'Booking ini sudah dibatalkan.',
                ]);
            }

            $booking->update(['status' => Booking::STATUS_CANCELLED]);

            return $booking;
        }, attempts: 3);

        Mail::to($booking->user)->queue(new BookingCancelled($booking, $cancelledBy->name));

        return $booking;
    }
}
