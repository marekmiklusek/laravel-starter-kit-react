<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Override;
use App\Models\User;
use Inertia\Middleware;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Illuminate\Support\Facades\Lang;
use App\Queries\RequiresSecondFactorEnrollmentQuery;

final class HandleInertiaRequests extends Middleware
{
    /**
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    #[Override]
    protected $rootView = 'app';

    public function __construct(private readonly RequiresSecondFactorEnrollmentQuery $requiresSecondFactorEnrollmentQuery) {}

    /**
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        return [
            ...parent::share($request),
            'name' => config()->string('app.name'),
            'auth' => [
                'user' => $user,
                'requiresSecondFactorEnrollment' => $user instanceof User
                    && $this->requiresSecondFactorEnrollmentQuery->get($user),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'locale' => App::getLocale(),
            'translations' => Lang::getLoader()->load(App::getLocale(), '*', '*'),
        ];
    }
}
