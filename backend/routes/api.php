<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\LivreController;

Route::get('/livres', [LivreController::class, 'index']);

Route::get('/livres/{id}', [LivreController::class, 'show']);

Route::post('/livres', [LivreController::class, 'store']);