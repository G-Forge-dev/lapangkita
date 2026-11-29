<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;

class WellKnownPasskeyController extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(): JsonResponse
    {
        return response()->json([
            'enroll' => route('security.edit'),
            'manage' => route('security.edit'),
        ]);
    }
}
