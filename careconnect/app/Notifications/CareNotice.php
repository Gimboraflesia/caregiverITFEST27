<?php

namespace App\Notifications;

use App\Models\Booking;
use Illuminate\Notifications\Notification;

/** Menyimpan jenis dan parameter saja. Kalimatnya disusun di tampilan sesuai bahasa pembaca. */
class CareNotice extends Notification
{
    /** @param  array<string, scalar|null>  $params */
    public function __construct(
        public string $kind,
        public array $params = [],
        public ?Booking $booking = null,
        public bool $urgent = false,
    ) {}

    /** @return list<string> */
    public function via(): array
    {
        return ['database'];
    }

    /** @return array<string, mixed> */
    public function toArray(): array
    {
        return ['kind' => $this->kind, 'params' => $this->params, 'booking_id' => $this->booking?->id, 'urgent' => $this->urgent];
    }
}
