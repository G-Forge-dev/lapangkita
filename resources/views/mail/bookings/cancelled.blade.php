<x-mail::message>
# Booking dibatalkan

Halo {{ $booking->user->name }},

Booking Anda telah **dibatalkan** oleh {{ $cancelledBy }}. Slot tersebut kini tersedia untuk dipesan kembali.

<x-mail::panel>
**Fasilitas:** {{ $booking->facility->name }} ({{ $booking->facility->type }})

**Tanggal:** {{ $booking->date->locale('id')->translatedFormat('l, j F Y') }}

**Jam:** {{ sprintf('%02d:00', $booking->start_hour) }}–{{ sprintf('%02d:00', $booking->end_hour) }} WIB

**Status:** Dibatalkan
</x-mail::panel>

<x-mail::button :url="route('bookings.index')">
Lihat riwayat booking
</x-mail::button>

Terima kasih,<br>
{{ config('app.name') }}
</x-mail::message>
