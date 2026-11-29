<?php

namespace App\Http\Controllers;

use App\Models\Facility;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class FacilityController extends Controller
{
    /**
     * Display the facilities list.
     */
    public function index(): Response
    {
        return Inertia::render('facilities/index', [
            'facilities' => Facility::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(),
        ]);
    }

    /**
     * Display a facility and its daily schedule.
     */
    public function show(Request $request, Facility $facility): Response
    {
        $date = $request->query('date');

        if (! is_string($date) || ! Carbon::hasFormat($date, 'Y-m-d') || Carbon::parse($date)->format('Y-m-d') !== $date) {
            $date = now()->toDateString();
        }

        $bookings = $facility->bookings()
            ->whereDate('date', $date)
            ->blocking()
            ->orderBy('start_hour')
            ->get()
            ->map(fn ($booking) => [
                'id' => $booking->id,
                'start_hour' => $booking->start_hour,
                'end_hour' => $booking->end_hour,
                'status' => $booking->status,
                'is_mine' => $booking->user_id === $request->user()?->getKey(),
            ])
            ->values();

        return Inertia::render('facilities/show', [
            'facility' => $facility,
            'date' => $date,
            'bookings' => $bookings,
            'today' => now()->toDateString(),
            'nowHour' => now()->hour,
        ]);
    }
}
