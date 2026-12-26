<?php

namespace App\Enums;

enum PaymentStatus: string
{
    case Unpaid = 'unpaid';
    case CashDue = 'cash_due';
    case Paid = 'paid';
}
