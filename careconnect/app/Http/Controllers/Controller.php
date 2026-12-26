<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

abstract class Controller
{
    /** Kembali ke halaman asal dengan pesan singkat dari lang/{id,en}/care.php. */
    protected function done(string $message): RedirectResponse
    {
        Inertia::flash('toast', ['type' => 'success', 'message' => __("care.done.$message")]);

        return back();
    }
}
