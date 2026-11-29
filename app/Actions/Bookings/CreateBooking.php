<?php

namespace App\Actions\Bookings;

use App\Mail\BookingCreated;
use App\Models\Booking;
use App\Models\Facility;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Validation\ValidationException;

class CreateBooking
{
    /**
     * Create a booking after checking opening hours and overlapping slots.
     *
     * @param  array<string, mixed>  $data
     */
    public function execute(User $user, Facility $facility, array $data): Booking
    {
        $startHour = (int) $data['start_hour'];
        $endHour = (int) $data['end_hour'];
        $date = (string) $data['date'];

        $this->ensureWithinBusinessRules($facility, $date, $startHour, $endHour);

        $booking = DB::transaction(function () use ($user, $facility, $data, $date, $startHour, $endHour): Booking {
            // Lock the facility row so overlapping requests for the same facility serialize.
            Facility::query()->whereKey($facility->getKey())->lockForUpdate()->first();

            $overlaps = Booking::query()
                ->where('facility_id', $facility->getKey())
                ->whereDate('date', $date)
                ->blocking()
                ->where('start_hour', '<', $endHour)
                ->where('end_hour', '>', $startHour)
                ->lockForUpdate()
                ->exists();

            if ($overlaps) {
                throw ValidationException::withMessages([
                    'start_hour' => 'Slot sudah dipesan orang lain. Silakan pilih jam lain.',
                ]);
            }

            return Booking::query()->create([
                'facility_id' => $facility->getKey(),
                'user_id' => $user->getKey(),
                'date' => $date,
                'start_hour' => $startHour,
                'end_hour' => $endHour,
                'status' => Booking::STATUS_PENDING,
                'notes' => $data['notes'] ?? null,
            ]);
        }, attempts: 3);

        Mail::to($user)->queue(new BookingCreated($booking));

        return $booking;
    }

    private function ensureWithinBusinessRules(Facility $facility, string $date, int $startHour, int $endHour): void
    {
        if (! $facility->is_active) {
            throw ValidationException::withMessages([
                'facility_id' => 'Fasilitas ini sedang tidak aktif dan tidak dapat dipesan.',
            ]);
        }

        if ($startHour < $facility->open_hour || $endHour > $facility->close_hour) {
            throw ValidationException::withMessages([
                'start_hour' => sprintf(
                    'Jam booking harus di antara %02d:00 dan %02d:00.',
                    $facility->open_hour,
                    $facility->close_hour,
                ),
            ]);
        }

        if ($endHour - $startHour > 4) {
            throw ValidationException::withMessages([
                'end_hour' => 'Durasi booking maksimal 4 jam.',
            ]);
        }

        if ($date === now()->toDateString() && $startHour <= now()->hour) {
            throw ValidationException::withMessages([
                'start_hour' => 'Jam mulai sudah lewat. Silakan pilih jam berikutnya.',
            ]);
        }
    }
}
