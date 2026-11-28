<?php

declare(strict_types=1);

use App\Models\User;
use Illuminate\Http\Request;
use Laravel\Fortify\Features;
use App\Http\Middleware\HandleInertiaRequests;

it('lets guests through', function (): void {
    $this->get(route('login'))->assertOk();
});

it('lets enrolled users through', function (): void {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk();
});

it('redirects unenrolled users to two factor setup', function (): void {
    $user = User::factory()->withoutSecondFactorEnrollment()->create();

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertRedirect(route('two-factor.show'));
});

it('redirects unenrolled users to passkeys when two factor is disabled', function (): void {
    config()->set('fortify.features', [
        Features::passkeys(['confirmPassword' => true]),
    ]);

    $user = User::factory()->withoutSecondFactorEnrollment()->create();

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertRedirect(route('passkeys.show'));
});

it('lets unenrolled users through when no second factor feature is enabled', function (): void {
    config()->set('fortify.features', []);

    $user = User::factory()->withoutSecondFactorEnrollment()->create();

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk();
});

it('lets unenrolled users through when enrollment is not required', function (): void {
    config()->set('fortify.second_factor_required', false);

    $user = User::factory()->withoutSecondFactorEnrollment()->create();

    $this->actingAs($user)
        ->get(route('dashboard'))
        ->assertOk();
});

it('lets unenrolled users reach the enrollment routes', function (string $routeName): void {
    $user = User::factory()->withoutSecondFactorEnrollment()->create();

    $this->actingAs($user)
        ->withSession(['auth.password_confirmed_at' => time()])
        ->get(route($routeName))
        ->assertOk();
})->with([
    'two-factor.show',
    'passkeys.show',
    'password.confirm',
]);

it('lets unenrolled users log out', function (): void {
    $user = User::factory()->withoutSecondFactorEnrollment()->create();

    $this->actingAs($user)
        ->post(route('logout'))
        ->assertRedirect('/');

    $this->assertGuest();
});

it('answers prefetch requests of unenrolled users without visiting the enrollment page', function (): void {
    $user = User::factory()->withoutSecondFactorEnrollment()->create([
        'two_factor_secret' => encrypt('secret'),
        'two_factor_recovery_codes' => encrypt(json_encode(['recovery-code-1'])),
    ]);

    $this->actingAs($user)
        ->withSession([
            'two_factor_empty_at' => time() - 10,
            'two_factor_confirming_at' => time() - 5,
        ])
        ->withHeaders([
            'X-Inertia' => 'true',
            'X-Inertia-Version' => (string) resolve(HandleInertiaRequests::class)->version(Request::create('/')),
            'Purpose' => 'prefetch',
        ])
        ->get(route('dashboard'))
        ->assertConflict()
        ->assertHeader('X-Inertia-Location', route('two-factor.show'));

    expect($user->refresh()->two_factor_secret)->not->toBeNull();
});
