<?php

use App\Models\Booking;
use App\Models\Facility;
use App\Models\User;

test('bookings outside the facility opening hours are rejected', function (int $start, int $end) {
    $facility = Facility::factory()->create(['open_hour' => 8, 'close_hour' => 22]);
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post(route('bookings.store'), [
        'facility_id' => $facility->id,
        'date' => now()->addDay()->toDateString(),
        'start_hour' => $start,
        'end_hour' => $end,
    ]);

    $response->assertSessionHasErrors([
        'start_hour' => 'Jam booking harus di antara 08:00 dan 22:00.',
    ]);
    $this->assertDatabaseCount('bookings', 0);
})->with([
    'sebelum jam buka' => [7, 9],
    'setelah jam tutup' => [21, 23],
]);

test('bookings longer than four hours are rejected', function () {
    $facility = Facility::factory()->create();
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post(route('bookings.store'), [
        'facility_id' => $facility->id,
        'date' => now()->addDay()->toDateString(),
        'start_hour' => 8,
        'end_hour' => 13,
    ]);

    $response->assertSessionHasErrors([
        'end_hour' => 'Durasi booking maksimal 4 jam.',
    ]);
    $this->assertDatabaseCount('bookings', 0);
});

test('bookings for a past date are rejected', function () {
    $facility = Facility::factory()->create();
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post(route('bookings.store'), [
        'facility_id' => $facility->id,
        'date' => now()->subDay()->toDateString(),
        'start_hour' => 10,
        'end_hour' => 12,
    ]);

    $response->assertSessionHasErrors([
        'date' => 'Tanggal tidak boleh di masa lalu.',
    ]);
    $this->assertDatabaseCount('bookings', 0);
});

test('a past hour today is rejected', function () {
    $this->travelTo(now()->setTime(14, 30));

    $facility = Facility::factory()->create();
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post(route('bookings.store'), [
        'facility_id' => $facility->id,
        'date' => now()->toDateString(),
        'start_hour' => 14,
        'end_hour' => 16,
    ]);

    $response->assertSessionHasErrors([
        'start_hour' => 'Jam mulai sudah lewat. Silakan pilih jam berikutnya.',
    ]);
    $this->assertDatabaseCount('bookings', 0);

    $this->travelBack();
});

test('an inactive facility cannot be booked', function () {
    $facility = Facility::factory()->inactive()->create();
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post(route('bookings.store'), [
        'facility_id' => $facility->id,
        'date' => now()->addDay()->toDateString(),
        'start_hour' => 10,
        'end_hour' => 12,
    ]);

    $response->assertSessionHasErrors([
        'facility_id' => 'Fasilitas ini sedang tidak aktif dan tidak dapat dipesan.',
    ]);
    $this->assertDatabaseCount('bookings', 0);
});

test('a cancelled booking frees its slot', function () {
    $facility = Facility::factory()->create();
    $owner = User::factory()->create();
    $booker = User::factory()->create();
    $date = now()->addDay()->toDateString();

    $booking = Booking::factory()->for($facility)->for($owner)->confirmed()->create([
        'date' => $date,
        'start_hour' => 14,
        'end_hour' => 16,
    ]);

    $this->actingAs($owner)
        ->put(route('bookings.cancel', $booking))
        ->assertSessionHasNoErrors();

    expect($booking->fresh()->status)->toBe(Booking::STATUS_CANCELLED);

    $response = $this->actingAs($booker)->post(route('bookings.store'), [
        'facility_id' => $facility->id,
        'date' => $date,
        'start_hour' => 14,
        'end_hour' => 16,
    ]);

    $response->assertSessionHasNoErrors();
    $this->assertDatabaseCount('bookings', 2);
});
