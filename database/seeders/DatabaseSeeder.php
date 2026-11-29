<?php

namespace Database\Seeders;

use App\Models\Booking;
use App\Models\Facility;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        if (Facility::query()->exists()) {
            return;
        }

        $admin = User::query()->firstOrCreate(
            ['email' => 'admin@lapangkita.test'],
            [
                'name' => 'Admin LapangKita',
                'password' => 'password',
                'email_verified_at' => now(),
                'role' => 'admin',
            ],
        );

        $user = User::query()->firstOrCreate(
            ['email' => 'user@lapangkita.test'],
            [
                'name' => 'Budi Santoso',
                'password' => 'password',
                'email_verified_at' => now(),
                'role' => 'user',
            ],
        );

        $futsalA = Facility::query()->create([
            'name' => 'Lapangan Futsal A',
            'type' => 'Lapangan Futsal',
            'description' => 'Lapangan futsal indoor dengan rumput sintetis dan pencahayaan LED.',
            'open_hour' => 8,
            'close_hour' => 22,
            'is_active' => true,
        ]);

        $futsalB = Facility::query()->create([
            'name' => 'Lapangan Futsal B',
            'type' => 'Lapangan Futsal',
            'description' => 'Lapangan futsal indoor kedua, cocok untuk latihan tim.',
            'open_hour' => 8,
            'close_hour' => 22,
            'is_active' => true,
        ]);

        $basket = Facility::query()->create([
            'name' => 'Lapangan Basket',
            'type' => 'Lapangan Basket',
            'description' => 'Lapangan basket outdoor dengan ring standar dan tribun kecil.',
            'open_hour' => 8,
            'close_hour' => 20,
            'is_active' => true,
        ]);

        Facility::query()->create([
            'name' => 'Ruang Rapat Utama',
            'type' => 'Ruang Rapat',
            'description' => 'Ruang rapat ber-AC dengan meja besar, proyektor, dan papan tulis.',
            'open_hour' => 9,
            'close_hour' => 17,
            'is_active' => true,
        ]);

        $tomorrow = now()->addDay()->toDateString();
        $yesterday = now()->subDay()->toDateString();

        Booking::query()->create([
            'facility_id' => $futsalA->getKey(),
            'user_id' => $user->getKey(),
            'date' => $tomorrow,
            'start_hour' => 15,
            'end_hour' => 17,
            'status' => Booking::STATUS_CONFIRMED,
            'notes' => 'Latihan rutin tim kantor.',
        ]);

        Booking::query()->create([
            'facility_id' => $futsalA->getKey(),
            'user_id' => $user->getKey(),
            'date' => $tomorrow,
            'start_hour' => 19,
            'end_hour' => 21,
            'status' => Booking::STATUS_PENDING,
            'notes' => null,
        ]);

        Booking::query()->create([
            'facility_id' => $futsalB->getKey(),
            'user_id' => $user->getKey(),
            'date' => $yesterday,
            'start_hour' => 10,
            'end_hour' => 12,
            'status' => Booking::STATUS_CONFIRMED,
            'notes' => 'Turnamen internal.',
        ]);

        Booking::query()->create([
            'facility_id' => $basket->getKey(),
            'user_id' => $user->getKey(),
            'date' => $yesterday,
            'start_hour' => 14,
            'end_hour' => 16,
            'status' => Booking::STATUS_CANCELLED,
            'notes' => null,
        ]);
    }
}
