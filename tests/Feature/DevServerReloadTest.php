<?php

/*
 * In a local environment Inertia's DevTools recorder writes a JSON file to
 * storage/inertia-devtools on every request. Tailwind scans the project for
 * class names, so under `npm run dev` each new file made @tailwindcss/vite send
 * a full reload: every visit loaded twice, and flashed data (a wrong password's
 * error message) was gone before anyone could read it.
 */

test('the dev server ignores the files Inertia DevTools writes on every request', function () {
    $folder = str_replace('\\', '/', substr(config('inertia.devtools.storage.path'), strlen(base_path()) + 1));

    expect($folder)->toBe('storage/inertia-devtools');

    preg_match('/ignored:\s*\[([^\]]*)\]/', file_get_contents(base_path('vite.config.js')), $ignored);

    expect($ignored[1] ?? '')->toContain("'**/{$folder}/**'");
});
