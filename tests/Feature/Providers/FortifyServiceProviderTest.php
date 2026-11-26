<?php

declare(strict_types=1);

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

it('throttles passkey attempts per credential', function (): void {
    $credential = ['credential' => ['id' => 'credential-id']];

    for ($attempt = 1; $attempt <= 10; $attempt++) {
        $this->postJson(route('passkey.login'), $credential)->assertUnprocessable();
    }

    $this->postJson(route('passkey.login'), $credential)->assertTooManyRequests();
    $this->postJson(route('passkey.login'), ['credential' => ['id' => 'other-credential-id']])->assertUnprocessable();
});

it('offers passkey password confirmation only to users with a passkey', function (): void {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('password.confirm'))
        ->assertInertia(fn (Assert $page): Assert => $page
            ->component('auth/confirm-password')
            ->where('canConfirmWithPasskey', false));

    $user->passkeys()->create([
        'name' => 'MacBook',
        'credential_id' => 'credential-id',
        'credential' => [],
    ]);

    $this->actingAs($user)
        ->get(route('password.confirm'))
        ->assertInertia(fn (Assert $page): Assert => $page
            ->where('canConfirmWithPasskey', true));
});
