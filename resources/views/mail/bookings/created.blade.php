<x-mail::message>
# Booking diterima

Halo {{ $booking->user->name }},

Booking Anda sudah kami terima dan saat ini **menunggu konfirmasi admin**.

<x-mail::panel>
**Fasilitas:** {{ $booking->facility->name }} ({{ $booking->facility->type }})

**Tanggal:** {{ $booking->date->locale('id')->translatedFormat('l, j F Y') }}

**Jam:** {{ sprintf('%02d:00', $booking->start_hour) }}–{{ sprintf('%02d:00', $booking->end_hour) }} WIB

**Status:** Menunggu konfirmasi
</x-mail::panel>

<x-mail::button :url="route('bookings.index')">
Lihat riwayat booking
</x-mail::button>

Terima kasih,<br>
{{ config('app.name') }}
</x-mail::message>
