<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\BookController;
use App\Http\Controllers\MemberController;
use Illuminate\Support\Facades\Route;

// Public authentication endpoints.
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);

    // Protected authentication endpoints.
    Route::middleware('auth:api')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});

// Public: everyone may read the book catalogue.
Route::apiResource('books', BookController::class)->only(['index', 'show']);

// Protected: only admin may create, edit, or delete books.
Route::middleware(['auth:api', 'role:admin'])->group(function () {
    Route::apiResource('books', BookController::class)->except(['index', 'show']);

    // Member data is managed by admin only.
    Route::apiResource('members', MemberController::class);
});

// Borrowing and returning require login; both user and admin can perform them.
Route::middleware('auth:api')->group(function () {
    Route::post('/members/{member}/borrow-book', [MemberController::class, 'borrowBook']);
    Route::patch('/members/{member}/return-book/{book}', [MemberController::class, 'returnBook']);
});
