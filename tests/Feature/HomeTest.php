<?php

use App\Models\Facility;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests can see the landing page', function () {
    Facility::factory()->create(['name' => 'Lapangan Futsal A']);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('home')
            ->has('facilities', 1));
});

test('authenticated users can see the landing page', function () {
    $this->actingAs(User::factory()->create())
        ->get(route('home'))
        ->assertOk();
});
