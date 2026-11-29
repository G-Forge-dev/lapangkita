<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Facility;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    /**
     * Display the admin dashboard.
     */
    public function index(Request $request): Response
    {
        $status = $request->query('status');

        if (! is_string($status) || ! in_array($status, Booking::STATUSES, true)) {
            $status = '';
        }

        return Inertia::render('admin/dashboard', [
            'pending' => Booking::query()
                ->with(['facility:id,name,type', 'user:id,name,email'])
                ->where('status', Booking::STATUS_PENDING)
                ->orderBy('date')
                ->orderBy('start_hour')
                ->get(),
            'bookings' => Booking::query()
                ->with(['facility:id,name,type', 'user:id,name,email'])
                ->when($status !== '', fn ($query) => $query->where('status', $status))
                ->latest('date')
                ->latest('start_hour')
                ->get(),
            'facilities' => Facility::query()
                ->withCount([
                    'bookings as future_bookings_count' => fn ($query) => $query
                        ->blocking()
                        ->whereDate('date', '>=', now()->toDateString()),
                ])
                ->orderBy('name')
                ->get(),
            'filter' => $status,
            'confirmedCount' => Booking::query()
                ->where('status', Booking::STATUS_CONFIRMED)
                ->count(),
        ]);
    }
}
