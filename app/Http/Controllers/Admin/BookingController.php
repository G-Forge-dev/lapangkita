<?php

namespace App\Http\Controllers\Admin;

use App\Actions\Bookings\TransitionBooking;
use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BookingController extends Controller
{
    /**
     * Confirm a pending booking.
     */
    public function confirm(Booking $booking, TransitionBooking $transitionBooking): RedirectResponse
    {
        $transitionBooking->confirm($booking);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Booking berhasil dikonfirmasi.']);

        return back();
    }

    /**
     * Cancel any booking.
     */
    public function cancel(Request $request, Booking $booking, TransitionBooking $transitionBooking): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $transitionBooking->cancel($booking, $user);

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Booking berhasil dibatalkan.']);

        return back();
    }
}
