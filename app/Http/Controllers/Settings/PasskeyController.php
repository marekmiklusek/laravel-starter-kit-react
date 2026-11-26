<?php

declare(strict_types=1);

namespace App\Http\Controllers\Settings;

use App\Models\User;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Fortify\Features;
use Laravel\Passkeys\Passkey;
use App\Queries\UserPasskeysQuery;
use Illuminate\Routing\Controllers\Middleware;
use Illuminate\Routing\Controllers\HasMiddleware;
use App\Http\Requests\Settings\ShowPasskeyRequest;

final readonly class PasskeyController implements HasMiddleware
{
    public function __construct(private UserPasskeysQuery $userPasskeysQuery) {}

    public static function middleware(): array
    {
        return Features::optionEnabled(Features::passkeys(), 'confirmPassword')
            ? [new Middleware('password.confirm', only: ['show'])]
            : [];
    }

    public function show(ShowPasskeyRequest $showPasskeyRequest): Response
    {
        /** @var User $user */
        $user = $showPasskeyRequest->user();

        return Inertia::render('settings/passkeys', [
            'passkeys' => $this->userPasskeysQuery->get($user)
                ->map(fn (Passkey $passkey): array => [
                    'id' => $passkey->id,
                    'name' => $passkey->name,
                    'authenticator' => $passkey->authenticator,
                    'created_at_diff' => $passkey->created_at?->diffForHumans(),
                    'last_used_at_diff' => $passkey->last_used_at?->diffForHumans(),
                ])
                ->values()
                ->all(),
        ]);
    }
}
