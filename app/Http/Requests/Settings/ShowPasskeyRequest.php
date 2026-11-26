<?php

declare(strict_types=1);

namespace App\Http\Requests\Settings;

use Laravel\Fortify\Features;
use Illuminate\Foundation\Http\FormRequest;

final class ShowPasskeyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return Features::canManagePasskeys();
    }
}
