<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\LivreController;

// Routes API des livres
Route::get('/livres', [LivreController::class, 'index']);
Route::get('/livres/{id}', [LivreController::class, 'show']);
Route::post('/livres', [LivreController::class, 'store']);
Route::put('/livres/{id}', [LivreController::class, 'update']);
Route::patch('/livres/{id}', [LivreController::class, 'patch']);
Route::delete('/livres/{id}', [LivreController::class, 'destroy']);