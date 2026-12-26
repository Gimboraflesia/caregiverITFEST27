<?php

namespace App\Enums;

enum CheckKind: string
{
    case Identity = 'identity';
    case Background = 'background';
    case Certificate = 'certificate';
    case References = 'references';
}
