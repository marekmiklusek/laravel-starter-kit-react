import { Head, router } from '@inertiajs/react';
import { KeyRound } from 'lucide-react';
import Heading from '@/components/heading';
import PasskeyItem from '@/components/passkey-item';
import PasskeyRegistration from '@/components/passkey-registration';
import { useTranslations } from '@/hooks/use-translations';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { destroy } from '@/routes/passkey';
import { show } from '@/routes/passkeys';
import type { BreadcrumbItem } from '@/types';
import type { Passkey } from '@/types/auth';

type Props = {
    passkeys: Passkey[];
};

export default function Passkeys({ passkeys }: Props) {
    const __ = useTranslations();

    const breadcrumbs: BreadcrumbItem[] = [
        {
            title: __('Passkeys'),
            href: show(),
        },
    ];

    const handleDelete = (passkeyId: number, onFinish: () => void) => {
        router.delete(destroy(passkeyId), {
            preserveScroll: true,
            onFinish,
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={__('Passkeys')} />

            <h1 className="sr-only">{__('Passkeys')}</h1>

            <SettingsLayout>
                <div className="space-y-6">
                    <Heading
                        variant="small"
                        title={__('Passkeys')}
                        description={__(
                            'Manage your passkeys for passwordless sign-in',
                        )}
                    />

                    <div className="overflow-hidden rounded-lg border border-border">
                        {passkeys.length > 0 ? (
                            passkeys.map((passkey) => (
                                <PasskeyItem
                                    key={passkey.id}
                                    passkey={passkey}
                                    onDelete={handleDelete}
                                />
                            ))
                        ) : (
                            <div className="p-8 text-center">
                                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
                                    <KeyRound className="h-7 w-7 text-muted-foreground" />
                                </div>
                                <p className="font-medium">
                                    {__('No passkeys yet')}
                                </p>
                                <p className="mt-1 text-sm text-muted-foreground">
                                    {__(
                                        'Add a passkey to sign in without a password',
                                    )}
                                </p>
                            </div>
                        )}
                    </div>

                    <PasskeyRegistration onSuccess={() => router.reload()} />
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
