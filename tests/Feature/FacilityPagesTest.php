<?php

use App\Models\Booking;
use App\Models\Facility;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('authenticated users can see the facilities page', function () {
    $facility = Facility::factory()->create(['name' => 'Lapangan Futsal A']);
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('facilities.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('facilities/index')
            ->has('facilities', 1)
            ->where('facilities.0.name', $facility->name));
});

test('the facility page shows bookings for the selected date', function () {
    $facility = Facility::factory()->create();
    $user = User::factory()->create();
    $date = now()->addDay()->toDateString();

    Booking::factory()->for($facility)->for($user)->create([
        'date' => $date,
        'start_hour' => 14,
        'end_hour' => 16,
    ]);

    $this->actingAs($user)
        ->get(route('facilities.show', ['facility' => $facility, 'date' => $date]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('facilities/show')
            ->where('date', $date)
            ->has('bookings', 1)
            ->where('bookings.0.start_hour', 14)
            ->where('bookings.0.end_hour', 16)
            ->where('bookings.0.is_mine', true));
});

test('the bookings page only lists bookings owned by the user', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create();
    $facility = Facility::factory()->create();

    Booking::factory()->for($facility)->for($user)->create();
    Booking::factory()->for($facility)->for($otherUser)->create();

    $this->actingAs($user)
        ->get(route('bookings.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('bookings/index')
            ->has('bookings', 1)
            ->where('bookings.0.user_id', $user->id));
});

test('admins can see pending bookings on the dashboard', function () {
    $admin = User::factory()->admin()->create();
    $booking = Booking::factory()->create();

    $this->actingAs($admin)
        ->get(route('admin.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/dashboard')
            ->has('pending', 1)
            ->where('pending.0.id', $booking->id)
            ->where('filter', '')
            ->where('confirmedCount', 0));
});

test('inactive facilities are hidden from the public list', function () {
    Facility::factory()->create(['name' => 'Fasilitas Aktif']);
    Facility::factory()->inactive()->create(['name' => 'Fasilitas Nonaktif']);

    $this->get(route('facilities.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('facilities/index')
            ->has('facilities', 1)
            ->where('facilities.0.name', 'Fasilitas Aktif'));
});
