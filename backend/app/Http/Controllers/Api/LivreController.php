<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Livre;
use Illuminate\Http\Request;

class LivreController extends Controller
{
public function index()
{
    $livres = Livre::all();

    return response()->json([
        'message' => 'Liste des livres récupérée avec succès',
        'data' => $livres
    ], 200);
}
public function show($id)
{
    $livre = Livre::find($id);

    if (!$livre) {
        return response()->json([
            'message' => 'Livre introuvable'
        ], 404);
    }

    return response()->json([
        'message' => 'Livre récupéré avec succès',
        'data' => $livre
    ], 200);
}
// Modifier un livre
public function update(Request $request, $id)
{
    $livre = Livre::find($id);

    if (!$livre) {
        return response()->json([
            'message' => 'Livre introuvable'
        ], 404);
    }

    $validated = $request->validate([
        'titre' => 'required|string|max:255',
        'auteur' => 'required|string|max:150',
        'prix' => 'required|numeric|min:0',
        'quantite' => 'required|integer|min:0',
    ]);

    $livre->update($validated);

    return response()->json([
        'message' => 'Livre modifié avec succès',
        'data' => $livre
    ], 200);
}

public function destroy($id)
{
    $livre = Livre::find($id);

    if (!$livre) {
        return response()->json([
            'message' => 'Livre introuvable'
        ], 404);
    }

    $livre->delete();

    return response()->json([
        'message' => 'Livre supprimé avec succès'
    ], 200);
}
public function store(Request $request)
{
    $validated = $request->validate([
        'titre' => 'required|string|max:255',
        'auteur' => 'required|string|max:150',
        'prix' => 'required|numeric|min:0',
        'quantite' => 'required|integer|min:0',
    ]);

    $livre = Livre::create($validated);

    return response()->json([
        'message' => 'Livre créé avec succès',
        'data' => $livre
    ], 201);
}
}