<?php

declare(strict_types=1);

use App\Models\User;
use Laravel\Fortify\Features;
use Laravel\Passkeys\Passkey;
use Inertia\Testing\AssertableInertia as Assert;

it('renders the passkeys of the user', function (): void {
    $user = User::factory()->create();

    /** @var Passkey $passkey */
    $passkey = $user->passkeys()->create([
        'name' => 'MacBook',
        'credential_id' => 'credential-id',
        'credential' => ['aaguid' => 'adce0002-35bc-c60a-648b-0b25f1f05503'],
    ]);

    $passkey->forceFill(['last_used_at' => now()->subHour()])->save();

    User::factory()->create()->passkeys()->create([
        'name' => 'Foreign passkey',
        'credential_id' => 'foreign-credential-id',
        'credential' => [],
    ]);

    $this->actingAs($user)
        ->withSession(['auth.password_confirmed_at' => time()])
        ->get(route('passkeys.show'))
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('settings/passkeys')
            ->has('passkeys', 1)
            ->where('passkeys.0', [
                'id' => $passkey->id,
                'name' => 'MacBook',
                'authenticator' => 'Chrome on Mac',
                'created_at_diff' => '0 seconds ago',
                'last_used_at_diff' => '1 hour ago',
            ]),
        );
});

it('requires password confirmation', function (): void {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('passkeys.show'))
        ->assertRedirect(route('password.confirm'));
});

it('forbids access when passkeys are disabled', function (): void {
    config()->set('fortify.features', []);

    $user = User::factory()->create();

    $this->actingAs($user)
        ->withSession(['auth.password_confirmed_at' => time()])
        ->get(route('passkeys.show'))
        ->assertForbidden();
});

it('skips password confirmation when passkeys do not require it', function (): void {
    Features::passkeys(['confirmPassword' => false]);

    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('passkeys.show'))
        ->assertOk();
});
