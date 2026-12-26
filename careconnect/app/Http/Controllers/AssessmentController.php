<?php

namespace App\Http\Controllers;

use App\Enums\Shift;
use App\Enums\Weekday;
use App\Support\Jakarta;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class AssessmentController extends Controller
{
    public function edit(Request $request): Response
    {
        return Inertia::render('assessment', ['assessment' => $request->user()->assessment]);
    }

    public function update(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'category_id' => ['required', Rule::exists('categories', 'id')->where('active', true)],
            'recipient_name' => ['required', 'string', 'max:120'],
            'recipient_age' => ['nullable', 'integer', 'between:0,110'],
            'relation' => ['required', 'string', 'max:40'],
            'needs' => ['required', 'array', 'min:1'],
            'needs.*' => ['distinct', 'exists:needs,id'],
            'recovery_other' => ['nullable', Rule::requiredIf(in_array('other', (array) $request->input('needs'), true)), 'string', 'max:255'],
            'days' => ['required', 'array', 'min:1'],
            'days.*' => ['distinct', Rule::enum(Weekday::class)],
            'shifts' => ['required', 'array', 'min:1'],
            'shifts.*' => ['distinct', Rule::enum(Shift::class)],
            'hours' => ['required', 'integer', 'between:1,12'],
            'start_date' => ['nullable', 'date_format:Y-m-d', 'after:'.Jakarta::today()->toDateString()],
            'area_id' => ['nullable', 'exists:areas,id'],
            'budget_max' => ['required', 'integer', 'between:0,1000000'],
            'notes' => ['nullable', 'string', 'max:2000'],
        ]);

        $request->user()->assessment()->updateOrCreate([], [
            ...$data, 'days' => Weekday::sort($data['days']), 'recovery_other' => $data['recovery_other'] ?? '', 'notes' => $data['notes'] ?? '',
        ]);

        return $this->done('assessment_saved', route('matches'));
    }
}
