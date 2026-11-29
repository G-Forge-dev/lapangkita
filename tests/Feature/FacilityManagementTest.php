<?php

use App\Models\Booking;
use App\Models\Facility;
use App\Models\User;

test('a facility with future active bookings cannot be deleted', function () {
    $facility = Facility::factory()->create();
    Booking::factory()->for($facility)->confirmed()->create([
        'date' => now()->addDay()->toDateString(),
    ]);
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)
        ->delete(route('admin.facilities.destroy', $facility));

    $response->assertSessionHasErrors([
        'facility' => 'Fasilitas masih memiliki booking aktif di masa depan. Batalkan booking tersebut atau nonaktifkan fasilitas ini.',
    ]);
    $this->assertDatabaseHas('facilities', ['id' => $facility->id]);
});

test('a facility without future active bookings can be deleted', function () {
    $facility = Facility::factory()->create();
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->delete(route('admin.facilities.destroy', $facility))
        ->assertSessionHasNoErrors();

    $this->assertDatabaseMissing('facilities', ['id' => $facility->id]);
});

test('admins can create a facility', function () {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->post(route('admin.facilities.store'), [
        'name' => 'Aula Serbaguna',
        'type' => 'Aula',
        'description' => 'Aula untuk acara komunitas.',
        'open_hour' => 8,
        'close_hour' => 20,
        'is_active' => '1',
    ]);

    $response->assertRedirect(route('admin.dashboard'));
    $this->assertDatabaseHas('facilities', [
        'name' => 'Aula Serbaguna',
        'type' => 'Aula',
        'open_hour' => 8,
        'close_hour' => 20,
        'is_active' => true,
    ]);
});

test('a facility closing hour must be after its opening hour', function () {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->post(route('admin.facilities.store'), [
        'name' => 'Ruang Salah',
        'type' => 'Ruang Rapat',
        'open_hour' => 17,
        'close_hour' => 9,
        'is_active' => '1',
    ]);

    $response->assertSessionHasErrors([
        'close_hour' => 'Jam tutup harus setelah jam buka.',
    ]);
    $this->assertDatabaseCount('facilities', 0);
});
