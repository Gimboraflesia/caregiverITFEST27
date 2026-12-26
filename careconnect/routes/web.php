<?php

use App\Http\Controllers\Admin;
use App\Http\Controllers\AssessmentController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\CareContactController;
use App\Http\Controllers\Caregiver;
use App\Http\Controllers\CarePlanController;
use App\Http\Controllers\ComplaintController;
use App\Http\Controllers\DailyReportController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FeedbackController;
use App\Http\Controllers\HandoverController;
use App\Http\Controllers\LanguageController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\SafetyCheckController;
use App\Http\Controllers\Settings;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');
Route::put('language', [LanguageController::class, 'update'])->name('language.update');

Route::middleware('auth')->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');
    Route::put('notifications/read', [NotificationController::class, 'readAll'])->name('notifications.read');
    Route::put('safety', [SafetyCheckController::class, 'update'])->name('safety.update');

    Route::get('settings/profile', [Settings\ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('settings/profile', [Settings\ProfileController::class, 'update'])->name('profile.update');
    Route::put('settings/password', [Settings\PasswordController::class, 'update'])->middleware('throttle:6,1')->name('password.update');

    // Siapa yang boleh melakukan apa di sebuah booking diatur di BookingPolicy.
    Route::prefix('bookings/{booking}')->name('bookings.')->group(function () {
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
    Route::post('handovers/{handover}/acknowledge', [HandoverController::class, 'acknowledge'])->name('handovers.acknowledge');

    Route::middleware('role:seeker')->group(function () {
        Route::put('assessment', [AssessmentController::class, 'update'])->name('assessment.update');
        Route::post('caregivers/{caregiver}/bookings', [BookingController::class, 'store'])->name('bookings.store');
        Route::post('contacts', [CareContactController::class, 'store'])->name('contacts.store');
        Route::delete('contacts/{contact}', [CareContactController::class, 'destroy'])->name('contacts.destroy');
    });

    Route::middleware('role:caregiver')->prefix('caregiver')->name('caregiver.')->group(function () {
        Route::put('profile', [Caregiver\ProfileController::class, 'update'])->name('profile.update');
        Route::post('application', [Caregiver\ProfileController::class, 'resubmit'])->name('application.resubmit');
        Route::post('checks/{kind}', [Caregiver\ProfileController::class, 'submitCheck'])->name('checks.submit');
    });

    Route::middleware('role:admin')->prefix('admin')->name('admin.')->group(function () {
        Route::patch('caregivers/{caregiver}/application', [Admin\CaregiverController::class, 'review'])->name('caregivers.review');
        Route::patch('caregivers/{caregiver}/checks/{kind}', [Admin\CaregiverController::class, 'reviewCheck'])->name('caregivers.checks');
        Route::patch('caregivers/{caregiver}/suspension', [Admin\CaregiverController::class, 'suspend'])->name('caregivers.suspend');
        Route::patch('users/{user}/suspension', [Admin\CaregiverController::class, 'suspendUser'])->name('users.suspend');
        Route::patch('complaints/{complaint}', [Admin\ModerationController::class, 'complaint'])->name('complaints.update');
        Route::patch('feedback/{feedback}', [Admin\ModerationController::class, 'feedback'])->name('feedback.update');
        Route::put('categories/{id}', [Admin\CategoryController::class, 'save'])->name('categories.save');
    });
});
