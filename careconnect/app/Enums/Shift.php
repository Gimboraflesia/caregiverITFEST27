<?php

namespace App\Enums;

enum Shift: string
{
    case Morning = 'morning';
    case Afternoon = 'afternoon';
    case Evening = 'evening';
    case Night = 'night';

    /** Waktu dari jam mulai ("07:30"). Batas yang sama ada di resources/js/lib/schedule.ts. */
    public static function at(string $time): self
    {
        return match (true) {
            $time >= '06:00' && $time < '11:00' => self::Morning,
            $time >= '11:00' && $time < '15:00' => self::Afternoon,
            $time >= '15:00' && $time < '19:00' => self::Evening,
            default => self::Night,
        };
    }
}
