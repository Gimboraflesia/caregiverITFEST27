<?php

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class SafetyCheckController extends Controller
{
    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate(['item' => ['required', 'integer', 'between:0,6'], 'done' => ['required', 'boolean']]);
        $checks = $request->user()->safetyChecks();

        $request->boolean('done')
            ? $checks->firstOrCreate(['item' => $data['item']])
            : $checks->where('item', $data['item'])->delete();

        return back();
    }
}
