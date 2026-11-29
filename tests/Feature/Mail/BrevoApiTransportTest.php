<?php

namespace Tests\Feature\Mail;

use App\Mail\Transport\BrevoApiTransport;
use Illuminate\Support\Facades\Http;
use Symfony\Component\Mime\Address;
use Symfony\Component\Mime\Email;

test('the brevo transport posts the email payload to the api', function () {
    Http::fake();

    $email = (new Email)
        ->from(new Address('sender@example.com', 'LapangKita'))
        ->to(new Address('user@example.com', 'Budi'))
        ->subject('Booking diterima')
        ->html('<p>Halo Budi</p>');

    $transport = new BrevoApiTransport('test-api-key');
    $sent = $transport->send($email);

    expect($sent)->not->toBeNull();

    Http::assertSent(function ($request) {
        return $request->url() === 'https://api.brevo.com/v3/smtp/email'
            && $request->hasHeader('api-key', 'test-api-key')
            && $request['sender']['email'] === 'sender@example.com'
            && $request['to'][0]['email'] === 'user@example.com'
            && $request['subject'] === 'Booking diterima'
            && $request['htmlContent'] === '<p>Halo Budi</p>';
    });
});
