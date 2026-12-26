<?php

namespace App\Http\Controllers;

use App\Models\CareContact;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class CareContactController extends Controller
{
    public function index(Request $request): Response
    {
        return Inertia::render('contacts', ['contacts' => $request->user()->careContacts()->oldest('id')->get(['id', 'name', 'email'])]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->merge(['email' => Str::lower($request->string('email')->toString())]);
        $data = $request->validate([
            'name' => ['nullable', 'string', 'max:120'],
            'email' => ['required', 'email', 'max:255', Rule::unique('care_contacts')->where('user_id', $request->user()->id)],
        ]);

        $request->user()->careContacts()->create(['name' => $data['name'] ?? '', 'email' => $data['email']]);

        return $this->done('contact_saved');
    }

    public function destroy(Request $request, CareContact $contact): RedirectResponse
    {
        abort_unless($contact->user_id === $request->user()->id, 403);
        $contact->delete();

        return $this->done('contact_deleted');
    }
}
