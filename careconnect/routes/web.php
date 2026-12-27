<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers\AssessmentController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\CareContactController;
use App\Http\Controllers\CareController;
use App\Http\Controllers\Caregiver;
use App\Http\Controllers\CaregiverController;
use App\Http\Controllers\CarePlanController;
use App\Http\Controllers\ComplaintController;
use App\Http\Controllers\DailyReportController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\EmailCheckController;
use App\Http\Controllers\FeedbackController;
use App\Http\Controllers\HandoverController;
use App\Http\Controllers\LanguageController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\SafetyController;
use App\Http\Controllers\Settings;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');
Route::put('language', [LanguageController::class, 'update'])->name('language.update');
Route::post('register/email', EmailCheckController::class)->middleware(['guest', 'throttle:30,1'])->name('register.email');

Route::middleware('auth')->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::put('notifications/read', [NotificationController::class, 'readAll'])->name('notifications.read');
    Route::get('safety', [SafetyController::class, 'index'])->name('safety');
    Route::put('safety', [SafetyController::class, 'update'])->name('safety.update');

    Route::get('caregivers', [CaregiverController::class, 'index'])->name('caregivers.index');
    Route::get('caregivers/{caregiver}', [CaregiverController::class, 'show'])->whereNumber('caregiver')->name('caregivers.show');
    Route::get('bookings', [BookingController::class, 'index'])->name('bookings.index');
    Route::get('care', [CareController::class, 'index'])->middleware('role:seeker,caregiver')->name('care');

    Route::get('settings/profile', [Settings\ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('settings/profile', [Settings\ProfileController::class, 'update'])->name('profile.update');
    Route::put('settings/password', [Settings\PasswordController::class, 'update'])->middleware('throttle:6,1')->name('password.update');

    // Siapa yang boleh melakukan apa di sebuah booking diatur di BookingPolicy.
    Route::prefix('bookings/{booking}')->name('bookings.')->group(function () {
        Route::get('/', [BookingController::class, 'show'])->name('show');
        Route::get('chat', [MessageController::class, 'index'])->name('chat');
        Route::get('care', [CareController::class, 'show'])->name('care');
        Route::patch('status', [BookingController::class, 'updateStatus'])->name('status');
        Route::post('payment', [PaymentController::class, 'store'])->name('payment.store');
        Route::post('payment/cash', [PaymentController::class, 'confirmCash'])->name('payment.cash');
        Route::post('messages', [MessageController::class, 'store'])->middleware('throttle:60,1')->name('messages.store');
        Route::put('plan', [CarePlanController::class, 'update'])->name('plan.update');
        Route::post('plan/acknowledge', [CarePlanController::class, 'acknowledge'])->name('plan.acknowledge');
        Route::post('reports', [DailyReportController::class, 'store'])->name('reports.store');
        Route::post('handovers', [HandoverController::class, 'store'])->name('handovers.store');
        Route::post('feedback', [FeedbackController::class, 'store'])->name('feedback.store');
        Route::post('complaints', [ComplaintController::class, 'store'])->name('complaints.store');
    });
    Route::get('reports/{report}/photo', [DailyReportController::class, 'photo'])->name('reports.photo');
    Route::patch('handovers/{handover}', [HandoverController::class, 'assign'])->name('handovers.assign');
    Route::post('handovers/{handover}/acknowledge', [HandoverController::class, 'acknowledge'])->name('handovers.acknowledge');

    Route::middleware('role:seeker')->group(function () {
        Route::get('matches', [CaregiverController::class, 'matches'])->name('matches');
        Route::get('compare', [CaregiverController::class, 'compare'])->name('compare');
        Route::get('feedback', [FeedbackController::class, 'index'])->name('feedback');
        Route::get('contacts', [CareContactController::class, 'index'])->name('contacts');
        Route::get('caregivers/{caregiver}/book', [BookingController::class, 'create'])->name('bookings.create');
        Route::get('assessment', [AssessmentController::class, 'edit'])->name('assessment.edit');
        Route::put('assessment', [AssessmentController::class, 'update'])->name('assessment.update');
        Route::post('caregivers/{caregiver}/bookings', [BookingController::class, 'store'])->name('bookings.store');
        Route::post('contacts', [CareContactController::class, 'store'])->name('contacts.store');
        Route::delete('contacts/{contact}', [CareContactController::class, 'destroy'])->name('contacts.destroy');
    });

    Route::middleware('role:caregiver')->prefix('caregiver')->name('caregiver.')->group(function () {
        Route::get('application', [Caregiver\ProfileController::class, 'application'])->name('application');
        Route::get('profile', [Caregiver\ProfileController::class, 'edit'])->name('profile');
        Route::get('schedule', [Caregiver\ProfileController::class, 'schedule'])->name('schedule');
        Route::put('availability', [Caregiver\ProfileController::class, 'availability'])->name('availability.update');
        Route::put('profile', [Caregiver\ProfileController::class, 'update'])->name('profile.update');
        Route::post('application', [Caregiver\ProfileController::class, 'resubmit'])->name('application.resubmit');
        Route::post('checks/{kind}', [Caregiver\ProfileController::class, 'submitCheck'])->name('checks.submit');
    });

    Route::middleware('role:admin')->prefix('admin')->name('admin.')->group(function () {
        Route::get('users', [Admin\OverviewController::class, 'users'])->name('users');
        Route::get('caregivers', [Admin\OverviewController::class, 'caregivers'])->name('caregivers');
        Route::get('moderation', [Admin\OverviewController::class, 'moderation'])->name('moderation');
        Route::get('categories', [Admin\OverviewController::class, 'categories'])->name('categories');
        Route::patch('caregivers/{caregiver}/application', [Admin\CaregiverController::class, 'review'])->name('caregivers.review');
        Route::patch('caregivers/{caregiver}/checks/{kind}', [Admin\CaregiverController::class, 'reviewCheck'])->name('caregivers.checks');
        Route::patch('caregivers/{caregiver}/suspension', [Admin\CaregiverController::class, 'suspend'])->name('caregivers.suspend');
        Route::patch('users/{user}/suspension', [Admin\CaregiverController::class, 'suspendUser'])->name('users.suspend');
        Route::patch('complaints/{complaint}', [Admin\ModerationController::class, 'complaint'])->name('complaints.update');
        Route::patch('feedback/{feedback}', [Admin\ModerationController::class, 'feedback'])->name('feedback.update');
        Route::put('categories/{id}', [Admin\CategoryController::class, 'save'])->name('categories.save');
    });
});
