{{-- Kerangka sebelum JavaScript siap. Hilang sendiri begitu #app terisi (lihat #boot di app.css). --}}
@php($side = ! in_array($page['component'], ['welcome', 'auth/login', 'auth/register'], true))
<div id="boot" aria-hidden="true" @class(['fixed inset-0 overflow-hidden bg-app', 'lg:pl-68' => $side])>
    @if ($side)
        <div class="fixed inset-y-4 left-4 hidden w-64 content-start gap-4 rounded-3xl bg-card p-5 shadow-float lg:grid">
            <span class="bone mb-3 h-9 w-36 rounded-full"></span>
            @for ($i = 0; $i < 8; $i++)
                <span class="bone h-6 rounded-full"></span>
            @endfor
        </div>
    @endif
    <div @class(['px-3 pt-3 sm:px-6 lg:pt-5', 'lg:hidden' => $side])>
        <div class="mx-auto flex h-15 max-w-6xl items-center gap-3 rounded-full bg-card px-4 shadow-float lg:h-17">
            <span class="bone size-9 rounded-full"></span>
            <span class="bone h-5 w-32 rounded-full"></span>
            <span class="bone ml-auto h-9 w-20 rounded-full"></span>
        </div>
    </div>
    <div class="bone-sweep mx-auto grid max-w-6xl gap-6 p-4 pt-8 sm:px-6">
        <span class="bone h-9 w-3/5 max-w-72 rounded-full"></span>
        <span class="bone h-4 w-4/5 max-w-md rounded-full"></span>
        <div class="grid gap-5 lg:grid-cols-2">
            @for ($i = 0; $i < 4; $i++)
                <div class="flex gap-5 rounded-3xl bg-card p-5 shadow-card">
                    <span class="bone h-28 w-24 shrink-0 rounded-t-full rounded-b-3xl"></span>
                    <span class="grid flex-1 content-start gap-3 pt-2">
                        <span class="bone h-5 w-4/5 max-w-48 rounded-full"></span>
                        <span class="bone h-3 w-full max-w-64 rounded-full"></span>
                        <span class="bone h-3 w-2/3 max-w-44 rounded-full"></span>
                    </span>
                </div>
            @endfor
        </div>
    </div>
</div>
