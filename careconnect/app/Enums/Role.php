<?php

namespace App\Enums;

enum Role: string
{
    case Seeker = 'seeker';
    case Caregiver = 'caregiver';
    case Admin = 'admin';
}
