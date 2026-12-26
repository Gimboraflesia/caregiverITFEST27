<?php

namespace App\Support;

use Illuminate\Validation\ValidationException;

/** Permintaan yang sah tetapi tidak cocok dengan keadaan data saat ini. Pesannya ada di lang/{id,en}/care.php. */
class Refuse
{
    public static function because(string $reason, string $field = 'booking'): never
    {
        throw ValidationException::withMessages([$field => __("care.$reason")]);
    }
}
