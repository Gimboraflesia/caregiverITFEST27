<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Complaint;
use App\Models\Feedback;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ModerationController extends Controller
{
    public function complaint(Request $request, Complaint $complaint): RedirectResponse
    {
        $data = $request->validate([
            'status' => ['required', Rule::in(['open', 'review', 'resolved'])],
            'resolution' => ['nullable', 'required_if:status,resolved', 'string', 'max:2000'],
        ]);
        $complaint->update(['status' => $data['status'], 'resolution' => $data['resolution'] ?? '']);

        return $this->done('complaint_updated');
    }

    public function feedback(Request $request, Feedback $feedback): RedirectResponse
    {
        $request->validate(['hidden' => ['required', 'boolean']]);
        $feedback->forceFill(['hidden' => $request->boolean('hidden')])->save();

        return $this->done('feedback_updated');
    }
}
