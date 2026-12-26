<?php

namespace App\Support;

use Carbon\CarbonImmutable;

/** Tanggal layanan mengikuti WIB, sedangkan server menyimpan waktu dalam UTC. */
class Jakarta
{
    public static function today(): CarbonImmutable
    {
        return CarbonImmutable::parse(CarbonImmutable::now('Asia/Jakarta')->toDateString());
    }
}
