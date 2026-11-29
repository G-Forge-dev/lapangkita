<?php

namespace App\Http\Controllers;

use App\Actions\Bookings\CreateBooking;
use App\Actions\Bookings\TransitionBooking;
use App\Http\Requests\StoreBookingRequest;
use App\Models\Booking;
use App\Models\Facility;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class BookingController extends Controller
{
    /**
     * Display the current user's bookings.
     */
    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        return Inertia::render('bookings/index', [
            'bookings' => $user
                ->bookings()
                ->with('facility:id,name,type')
                ->latest()
                ->get(),
        ]);
    }

    /**
     * Store a new booking for the current user.
     */
    public function store(StoreBookingRequest $request, CreateBooking $createBooking): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $facility = Facility::query()->findOrFail($request->integer('facility_id'));

        $booking = $createBooking->execute($user, $facility, $request->validated());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Booking berhasil dibuat dan menunggu konfirmasi admin.',
        ]);

        return to_route('facilities.show', [
            'facility' => $facility,
            'date' => $booking->date->toDateString(),
        ]);
    }

    /**
     * Cancel one of the current user's bookings.
     */
    public function cancel(Request $request, Booking $booking, TransitionBooking $transitionBooking): RedirectResponse
    {
        Gate::authorize('cancel', $booking);

        /** @var User $user */
        $user = $request->user();

        $transitionBooking->cancel($booking, $user);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Booking berhasil dibatalkan.',
        ]);

        return back();
    }
}
