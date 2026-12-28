<?php

use App\Http\Middleware\HandleInertiaRequests;

/*
 * After a deploy, people who still have the app open are asked to refresh
 * (owner, 2026-12-28). fancy-inertia does the work; app.tsx has to turn it on.
 */

test('the app asks people to refresh after a deploy', function () {
    $app = file_get_contents(base_path('resources/js/app.tsx'));

    // Off in dev, where Vite already reloads the page.
    expect($app)->toContain('appUpdate: { enabled: import.meta.env.PROD }');
});

test('a stale page is told so by the server', function () {
    $current = app(HandleInertiaRequests::class)->version(request()) ?? '';

    $this->get('/', ['X-Inertia' => 'true', 'X-Inertia-Version' => $current])->assertOk();
    $this->get('/', ['X-Inertia' => 'true', 'X-Inertia-Version' => 'an-older-build'])->assertStatus(409);
});

test('the optional what is new package is pointed to, not installed', function () {
    $manifest = json_decode(file_get_contents(base_path('package.json')), true, 512, JSON_THROW_ON_ERROR);

    foreach (['resources/js/app.tsx', 'README.md', 'AGENTS.md'] as $file) {
        expect(file_get_contents(base_path($file)))->toContain('@particle-academy/fancy-whats-new');
    }

    expect(array_keys($manifest['dependencies']))->not->toContain('@particle-academy/fancy-whats-new');
});
