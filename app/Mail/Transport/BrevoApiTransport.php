<?php

namespace App\Mail\Transport;

use Illuminate\Support\Facades\Http;
use Symfony\Component\Mailer\Envelope;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\TransportInterface;
use Symfony\Component\Mime\Address;
use Symfony\Component\Mime\Email;
use Symfony\Component\Mime\RawMessage;

class BrevoApiTransport implements TransportInterface
{
    public function __construct(
        private readonly string $apiKey,
        private readonly string $endpoint = 'https://api.brevo.com/v3/smtp/email',
    ) {}

    public function send(RawMessage $message, ?Envelope $envelope = null): ?SentMessage
    {
        if (! $message instanceof Email) {
            throw new \InvalidArgumentException('Brevo API transport only supports Symfony Email messages.');
        }

        $envelope ??= Envelope::create($message);
        $from = $message->getFrom()[0] ?? $envelope->getSender();

        $payload = [
            'sender' => [
                'email' => $from->getAddress(),
                'name' => $from->getName() ?: null,
            ],
            'to' => $this->addresses($message->getTo()),
            'subject' => $message->getSubject() ?? '',
            'htmlContent' => $message->getHtmlBody() ?? $message->getTextBody() ?? '',
        ];

        if ($message->getCc() !== []) {
            $payload['cc'] = $this->addresses($message->getCc());
        }

        if ($message->getBcc() !== []) {
            $payload['bcc'] = $this->addresses($message->getBcc());
        }

        if ($message->getReplyTo() !== []) {
            $payload['replyTo'] = $this->addresses($message->getReplyTo())[0];
        }

        if ($message->getTextBody() !== null && $message->getHtmlBody() !== null) {
            $payload['textContent'] = $message->getTextBody();
        }

        Http::withHeaders([
            'api-key' => $this->apiKey,
            'accept' => 'application/json',
        ])->post($this->endpoint, $payload)->throw();

        return new SentMessage($message, $envelope);
    }

    /**
     * @param  array<int, Address>  $addresses
     * @return array<int, array{email: string, name: string|null}>
     */
    private function addresses(array $addresses): array
    {
        return array_map(fn (Address $address): array => [
            'email' => $address->getAddress(),
            'name' => $address->getName() ?: null,
        ], $addresses);
    }

    public function __toString(): string
    {
        return 'brevo';
    }
}
