<?php

declare(strict_types=1);

namespace App\Http\Requests\Settings;

use Laravel\Fortify\Features;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\ValidationRule;

final class ShowPasskeyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return Features::canManagePasskeys();
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [];
    }
}
