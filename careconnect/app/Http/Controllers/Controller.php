<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

abstract class Controller
{
    /** Kembali ke halaman asal, atau ke $to, dengan pesan singkat dari lang/{id,en}/care.php. */
    protected function done(string $message, ?string $to = null): RedirectResponse
    {
        Inertia::flash('toast', ['type' => 'success', 'message' => __("care.done.$message")]);

        return $to === null ? back() : redirect($to);
    }
}
