import { usePasskeyRegister } from '@laravel/passkeys/react';
import { Plus } from 'lucide-react';
import type { FormEvent } from 'react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useTranslations } from '@/hooks/use-translations';

type Props = {
    onSuccess: () => void;
};

function defaultPasskeyName(): string {
    const userAgent = navigator.userAgent;

    const browser = [
        { pattern: /Edg|Edge/, name: 'Edge' },
        { pattern: /OPR|Opera|OPiOS/, name: 'Opera' },
        { pattern: /Firefox|FxiOS/, name: 'Firefox' },
        { pattern: /Chrome|CriOS/, name: 'Chrome' },
        { pattern: /Safari/, name: 'Safari' },
    ].find(({ pattern }) => pattern.test(userAgent))?.name;

    const operatingSystem = [
        { pattern: /iPhone/, name: 'iPhone' },
        { pattern: /iPad|Macintosh(?=.*Mobile)/, name: 'iPad' },
        { pattern: /Android/, name: 'Android' },
        { pattern: /Mac/, name: 'Mac' },
        { pattern: /Windows/, name: 'Windows' },
    ].find(({ pattern }) => pattern.test(userAgent))?.name;

    return [browser, operatingSystem].filter(Boolean).join(' on ');
}

export default function PasskeyRegistration({ onSuccess }: Props) {
    const __ = useTranslations();
    const [name, setName] = useState(defaultPasskeyName);
    const [showForm, setShowForm] = useState(false);

    const { register, isLoading, error, isSupported } = usePasskeyRegister({
        onSuccess: () => {
            setName(defaultPasskeyName());
            setShowForm(false);
            onSuccess();
        },
    });

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();

        if (!name.trim()) {
            return;
        }

        await register(name);
    };

    const handleCancel = () => {
        setShowForm(false);
        setName(defaultPasskeyName());
    };

    if (!isSupported) {
        return (
            <p className="text-sm text-muted-foreground">
                {__('Passkeys are not supported in this browser.')}
            </p>
        );
    }

    if (!showForm) {
        return (
            <Button onClick={() => setShowForm(true)}>
                <Plus />
                {__('Add passkey')}
            </Button>
        );
    }

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-lg border border-border bg-muted/50 p-4"
        >
            <div className="grid gap-2">
                <Label htmlFor="passkey-name">{__('Passkey name')}</Label>
                <Input
                    id="passkey-name"
                    type="text"
                    value={name}
                    maxLength={255}
                    onChange={(event) => setName(event.target.value)}
                    placeholder={__('e.g., MacBook Pro, iPhone')}
                    autoFocus
                />
                <p className="text-xs text-muted-foreground">
                    {__(
                        'Give this passkey a name to help you identify it later.',
                    )}
                </p>
            </div>

            {error && <InputError message={error} />}

            <div className="flex gap-2">
                <Button type="submit" disabled={isLoading || !name.trim()}>
                    {isLoading && <Spinner />}
                    {isLoading ? __('Registering...') : __('Register passkey')}
                </Button>
                <Button type="button" variant="ghost" onClick={handleCancel}>
                    {__('Cancel')}
                </Button>
            </div>
        </form>
    );
}
