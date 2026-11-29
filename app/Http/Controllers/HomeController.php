<?php

namespace App\Http\Controllers;

use App\Models\Facility;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    /**
     * Display the public landing page.
     */
    public function __invoke(): Response
    {
        return Inertia::render('home', [
            'facilities' => Facility::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(),
        ]);
    }
}
