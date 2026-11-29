<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\FacilityRequest;
use App\Models\Facility;
use Illuminate\Http\RedirectResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class FacilityController extends Controller
{
    /**
     * Show the form for creating a facility.
     */
    public function create(): Response
    {
        return Inertia::render('admin/facilities/create');
    }

    /**
     * Store a newly created facility.
     */
    public function store(FacilityRequest $request): RedirectResponse
    {
        Facility::query()->create($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Fasilitas berhasil ditambahkan.']);

        return to_route('admin.dashboard');
    }

    /**
     * Show the form for editing a facility.
     */
    public function edit(Facility $facility): Response
    {
        return Inertia::render('admin/facilities/edit', [
            'facility' => $facility,
        ]);
    }

    /**
     * Update the given facility.
     */
    public function update(FacilityRequest $request, Facility $facility): RedirectResponse
    {
        $facility->update($request->validated());

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Fasilitas berhasil diperbarui.']);

        return to_route('admin.dashboard');
    }

    /**
     * Delete the given facility when it has no future bookings.
     */
    public function destroy(Facility $facility): RedirectResponse
    {
        $hasFutureBookings = $facility->bookings()
            ->blocking()
            ->whereDate('date', '>=', now()->toDateString())
            ->exists();

        if ($hasFutureBookings) {
            throw ValidationException::withMessages([
                'facility' => 'Fasilitas masih memiliki booking aktif di masa depan. Batalkan booking tersebut atau nonaktifkan fasilitas ini.',
            ]);
        }

        $facility->delete();

        Inertia::flash('toast', ['type' => 'success', 'message' => 'Fasilitas berhasil dihapus.']);

        return back();
    }
}
