<?php

namespace App\Http\Controllers;

use App\Models\Caregiver;
use App\Support\CaregiverView;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/** Mencari, mencocokkan, dan membandingkan. Skornya dihitung di browser oleh resources/js/lib/matching.ts. */
class CaregiverController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('caregivers/index', [
            'caregivers' => CaregiverView::listed(),
            'assessment' => $request->user()->assessment,
        ]);
    }

    public function show(Request $request, Caregiver $caregiver): Response
    {
        Gate::authorize('view', $caregiver);

        return Inertia::render('caregivers/show', [
            'caregiver' => CaregiverView::passport($caregiver),
            'assessment' => $request->user()->assessment,
        ]);
    }

    public function matches(Request $request): Response
    {
        $assessment = $request->user()->assessment;

        return Inertia::render('caregivers/matches', [
            'assessment' => $assessment,
            'caregivers' => $assessment ? CaregiverView::listed() : [],
        ]);
    }

    /** Pilihannya ada di alamat (?ids=1,2,3), jadi perbandingan bisa dibagikan. */
    public function compare(Request $request): Response
    {
        $ids = array_slice(array_filter(array_map(intval(...), explode(',', $request->string('ids')->toString()))), 0, 3);

        return Inertia::render('caregivers/compare', [
            'assessment' => $request->user()->assessment,
            'caregivers' => CaregiverView::query()->listed()->whereKey($ids)->get()
                ->sortBy(fn (Caregiver $c): int|false => array_search($c->id, $ids, true))->values()->map(CaregiverView::passport(...)),
        ]);
    }
}
