import { Link, usePage } from '@inertiajs/react';
import { ShieldAlert } from 'lucide-react';
import type { PropsWithChildren } from 'react';
import Heading from '@/components/heading';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useTranslations } from '@/hooks/use-translations';
import { cn, toUrl } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { show as showPasskeys } from '@/routes/passkeys';
import { edit } from '@/routes/profile';
import { show } from '@/routes/two-factor';
import { edit as editPassword } from '@/routes/user-password';
import type { NavItem } from '@/types';

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const __ = useTranslations();
    const { auth } = usePage().props;

    // When server-side rendering, we only render the layout on the client...
    if (typeof window === 'undefined') {
        return null;
    }

    const sidebarNavItems: NavItem[] = [
        {
            title: __('Profile'),
            href: edit(),
            icon: null,
        },
        {
            title: __('Password'),
            href: editPassword(),
            icon: null,
        },
        {
            title: __('Two-factor auth'),
            href: show(),
            icon: null,
        },
        {
            title: __('Passkeys'),
            href: showPasskeys(),
            icon: null,
        },
        {
            title: __('Appearance'),
            href: editAppearance(),
            icon: null,
        },
    ];

    return (
        <div className="px-4 py-6">
            <Heading
                title={__('Settings')}
                description={__('Manage your profile and account settings')}
            />

            <div className="flex flex-col lg:flex-row lg:space-x-12">
                <aside className="w-full max-w-xl lg:w-48">
                    <nav
                        className="flex flex-col space-y-1 space-x-0"
                        aria-label={__('Settings')}
                    >
                        {sidebarNavItems.map((item, index) => (
                            <Button
                                key={`${toUrl(item.href)}-${index}`}
                                size="sm"
                                variant="ghost"
                                asChild
                                className={cn('w-full justify-start', {
                                    'bg-muted': isCurrentOrParentUrl(item.href),
                                })}
                            >
                                <Link href={item.href}>
                                    {item.icon && (
                                        <item.icon className="h-4 w-4" />
                                    )}
                                    {item.title}
                                </Link>
                            </Button>
                        ))}
                    </nav>
                </aside>

                <Separator className="my-6 lg:hidden" />

                <div className="flex-1 md:max-w-2xl">
                    <section className="max-w-xl space-y-12">
                        {auth.requiresSecondFactorEnrollment && (
                            <Alert
                                data-test="second-factor-enrollment-notice"
                                className="border-amber-300 bg-amber-50 text-amber-900 *:data-[slot=alert-description]:text-amber-800 dark:border-amber-500/40 dark:bg-amber-500/10 dark:text-amber-200 dark:*:data-[slot=alert-description]:text-amber-300"
                            >
                                <ShieldAlert />
                                <AlertTitle>
                                    {__('Secure your account')}
                                </AlertTitle>
                                <AlertDescription>
                                    {__(
                                        'Set up two-factor authentication or add a passkey before you continue.',
                                    )}
                                </AlertDescription>
                            </Alert>
                        )}

                        {children}
                    </section>
                </div>
            </div>
        </div>
    );
}
