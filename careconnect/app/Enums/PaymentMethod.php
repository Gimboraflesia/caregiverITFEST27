<?php

namespace App\Enums;

enum PaymentMethod: string
{
    case Transfer = 'transfer';
    case EWallet = 'ewallet';
    case Cash = 'cash';
}
