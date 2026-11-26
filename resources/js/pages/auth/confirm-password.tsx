import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import PasskeyVerify from '@/components/passkey-verify';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useTranslations } from '@/hooks/use-translations';
import AuthLayout from '@/layouts/auth-layout';
import { confirm, confirmOptions } from '@/routes/passkey';
import { store } from '@/routes/password/confirm';

type Props = {
    canConfirmWithPasskey: boolean;
};

export default function ConfirmPassword({ canConfirmWithPasskey }: Props) {
    const __ = useTranslations();

    return (
        <AuthLayout
            title={__('Confirm your password')}
            description={__(
                'This is a secure area of the application. Please confirm your password before continuing.',
            )}
        >
            <Head title={__('Confirm password')} />

            {canConfirmWithPasskey && (
                <PasskeyVerify
                    routes={{
                        options: confirmOptions(),
                        submit: confirm(),
                    }}
                    label={__('Confirm with passkey')}
                    loadingLabel={__('Confirming...')}
                    separator={__('Or confirm with password')}
                />
            )}

            <Form {...store.form()} resetOnSuccess={['password']}>
                {({ processing, errors }) => (
                    <div className="space-y-6">
                        <div className="grid gap-2">
                            <Label htmlFor="password">{__('Password')}</Label>
                            <Input
                                id="password"
                                type="password"
                                name="password"
                                placeholder={__('Password')}
                                autoComplete="current-password"
                                autoFocus
                            />

                            <InputError message={errors.password} />
                        </div>

                        <div className="flex items-center">
                            <Button
                                className="w-full"
                                disabled={processing}
                                data-test="confirm-password-button"
                            >
                                {processing && <Spinner />}
                                {__('Confirm password')}
                            </Button>
                        </div>
                    </div>
                )}
            </Form>
        </AuthLayout>
    );
}
