<?php

use App\Models\Booking;
use App\Models\Facility;
use App\Models\User;

test('users cannot cancel another user booking', function () {
    $booking = Booking::factory()->create();
    $otherUser = User::factory()->create();

    $this->actingAs($otherUser)
        ->put(route('bookings.cancel', $booking))
        ->assertForbidden();

    expect($booking->fresh()->status)->toBe(Booking::STATUS_PENDING);
});

test('regular users cannot open the admin dashboard', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('admin.dashboard'))
        ->assertForbidden();
});

test('admins can confirm a booking', function () {
    $booking = Booking::factory()->create();
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->put(route('admin.bookings.confirm', $booking))
        ->assertSessionHasNoErrors();

    expect($booking->fresh()->status)->toBe(Booking::STATUS_CONFIRMED);
});

test('admins can cancel any booking', function () {
    $booking = Booking::factory()->confirmed()->create();
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->put(route('admin.bookings.cancel', $booking))
        ->assertSessionHasNoErrors();

    expect($booking->fresh()->status)->toBe(Booking::STATUS_CANCELLED);
});

test('guests can browse facilities but must log in to see their bookings', function () {
    $facility = Facility::factory()->create();

    $this->get(route('facilities.index'))->assertOk();
    $this->get(route('facilities.show', $facility))->assertOk();
    $this->get(route('bookings.index'))->assertRedirect(route('login'));
});
