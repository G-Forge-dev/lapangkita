<?php

use App\Mail\BookingCancelled;
use App\Mail\BookingConfirmed;
use App\Mail\BookingCreated;
use App\Models\Booking;
use App\Models\Facility;
use App\Models\User;
use Illuminate\Mail\SendQueuedMailable;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Queue;

test('creating a booking pushes a booking created email to the queue', function () {
    Queue::fake();

    $facility = Facility::factory()->create();
    $user = User::factory()->create();

    $this->actingAs($user)->post(route('bookings.store'), [
        'facility_id' => $facility->id,
        'date' => now()->addDay()->toDateString(),
        'start_hour' => 10,
        'end_hour' => 12,
    ])->assertSessionHasNoErrors();

    Queue::assertPushed(
        SendQueuedMailable::class,
        fn (SendQueuedMailable $job) => $job->mailable instanceof BookingCreated
            && $job->mailable->hasTo($user->email),
    );
});

test('confirming a booking queues a booking confirmed email', function () {
    Mail::fake();

    $booking = Booking::factory()->create();
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->put(route('admin.bookings.confirm', $booking))
        ->assertSessionHasNoErrors();

    Mail::assertQueued(BookingConfirmed::class, fn (BookingConfirmed $mail) => $mail->hasTo($booking->user->email));
});

test('cancelling a booking queues a booking cancelled email with the canceller name', function () {
    Mail::fake();

    $booking = Booking::factory()->confirmed()->create();
    $admin = User::factory()->admin()->create();

    $this->actingAs($admin)
        ->put(route('admin.bookings.cancel', $booking))
        ->assertSessionHasNoErrors();

    Mail::assertQueued(
        BookingCancelled::class,
        fn (BookingCancelled $mail) => $mail->hasTo($booking->user->email)
            && $mail->cancelledBy === $admin->name,
    );
});
