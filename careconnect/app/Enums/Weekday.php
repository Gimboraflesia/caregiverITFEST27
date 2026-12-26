<?php

namespace App\Enums;

enum Weekday: string
{
    case Monday = 'mon';
    case Tuesday = 'tue';
    case Wednesday = 'wed';
    case Thursday = 'thu';
    case Friday = 'fri';
    case Saturday = 'sat';
    case Sunday = 'sun';

    /**
     * Hari unik dalam urutan Senin sampai Minggu.
     *
     * @param  array<int, string>  $days
     * @return list<string>
     */
    public static function sort(array $days): array
    {
        return array_values(array_intersect(array_column(self::cases(), 'value'), $days));
    }
}
