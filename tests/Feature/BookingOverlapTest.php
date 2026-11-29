<?php

use App\Models\Booking;
use App\Models\Facility;
use App\Models\User;

test('overlapping bookings are rejected', function (int $start, int $end) {
    $facility = Facility::factory()->create();
    $owner = User::factory()->create();
    $booker = User::factory()->create();
    $date = now()->addDay()->toDateString();

    Booking::factory()->for($facility)->for($owner)->create([
        'date' => $date,
        'start_hour' => 14,
        'end_hour' => 16,
    ]);

    $response = $this->actingAs($booker)->post(route('bookings.store'), [
        'facility_id' => $facility->id,
        'date' => $date,
        'start_hour' => $start,
        'end_hour' => $end,
    ]);

    $response->assertSessionHasErrors([
        'start_hour' => 'Slot sudah dipesan orang lain. Silakan pilih jam lain.',
    ]);
    $this->assertDatabaseCount('bookings', 1);
})->with([
    'persis sama' => [14, 16],
    'menabrak di awal' => [13, 15],
    'menabrak di akhir' => [15, 17],
    'memuat penuh booking lama' => [13, 17],
    'di dalam booking lama' => [14, 15],
]);

test('a booking that touches the end of another booking is accepted', function () {
    $facility = Facility::factory()->create();
    $owner = User::factory()->create();
    $booker = User::factory()->create();
    $date = now()->addDay()->toDateString();

    Booking::factory()->for($facility)->for($owner)->create([
        'date' => $date,
        'start_hour' => 14,
        'end_hour' => 16,
    ]);

    $response = $this->actingAs($booker)->post(route('bookings.store'), [
        'facility_id' => $facility->id,
        'date' => $date,
        'start_hour' => 16,
        'end_hour' => 18,
    ]);

    $response
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('facilities.show', [
            'facility' => $facility,
            'date' => $date,
        ]));

    $this->assertDatabaseCount('bookings', 2);
});
