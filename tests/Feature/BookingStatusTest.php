<?php

use App\Models\Booking;
use App\Models\User;

test('a cancelled booking cannot be confirmed', function () {
    $booking = Booking::factory()->cancelled()->create();
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)
        ->put(route('admin.bookings.confirm', $booking));

    $response->assertSessionHasErrors([
        'status' => 'Hanya booking yang menunggu konfirmasi yang dapat dikonfirmasi.',
    ]);
    expect($booking->fresh()->status)->toBe(Booking::STATUS_CANCELLED);
});

test('a confirmed booking cannot be confirmed again', function () {
    $booking = Booking::factory()->confirmed()->create();
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)
        ->put(route('admin.bookings.confirm', $booking));

    $response->assertSessionHasErrors('status');
    expect($booking->fresh()->status)->toBe(Booking::STATUS_CONFIRMED);
});

test('a cancelled booking cannot be cancelled again', function () {
    $booking = Booking::factory()->cancelled()->create();
    $user = User::factory()->create();
    $booking->update(['user_id' => $user->id]);

    $response = $this->actingAs($user)
        ->put(route('bookings.cancel', $booking));

    $response->assertSessionHasErrors([
        'status' => 'Booking ini sudah dibatalkan.',
    ]);
    expect($booking->fresh()->status)->toBe(Booking::STATUS_CANCELLED);
});
