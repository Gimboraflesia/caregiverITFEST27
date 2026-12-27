<?php

namespace App\Http\Controllers;

use App\Concerns\ProfileValidationRules;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/** Memberi tahu lebih awal kalau email sudah terdaftar, sebelum bagian berikutnya dari form daftar diisi. */
class EmailCheckController extends Controller
{
    use ProfileValidationRules;

    public function __invoke(Request $request): Response
    {
        $request->validate(['email' => $this->emailRules()]);

        return response()->noContent();
    }
}
