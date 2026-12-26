import { Form, Head, usePage } from '@inertiajs/react';
import { Field } from '@/components/field';
import Heading from '@/components/heading';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import { update as updatePassword } from '@/routes/password';
import { update } from '@/routes/profile';

export default function Profile() {
    const { t } = useI18n();
    const { user } = usePage().props.auth;

    return (
        <div className="grid max-w-xl gap-12 p-4 md:p-6">
            <Head title={t('nav.settings')} />
            <Form
                {...update.form()}
                options={{ preserveScroll: true }}
                className="grid gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <Heading title={t('settings.profile')} />
                        <Field
                            name="name"
                            label={t('field.name')}
                            defaultValue={user?.name}
                            error={errors.name}
                            autoComplete="name"
                            required
                        />
                        <Field
                            name="email"
                            type="email"
                            label={t('field.email')}
                            defaultValue={user?.email}
                            error={errors.email}
                            autoComplete="email"
                            required
                        />
                        <Button
                            type="submit"
                            disabled={processing}
                            className="justify-self-start"
                        >
                            {t('settings.save')}
                        </Button>
                    </>
                )}
            </Form>
            <Form
                {...updatePassword.form()}
                options={{ preserveScroll: true }}
                resetOnSuccess
                resetOnError
                className="grid gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <Heading title={t('settings.password')} />
                        <Field
                            name="current_password"
                            label={t('field.passwordCurrent')}
                            error={errors.current_password}
                        >
                            <PasswordInput
                                name="current_password"
                                autoComplete="current-password"
                                required
                            />
                        </Field>
                        <Field
                            name="password"
                            label={t('field.passwordNew')}
                            error={errors.password}
                        >
                            <PasswordInput
                                name="password"
                                autoComplete="new-password"
                                required
                            />
                        </Field>
                        <Field
                            name="password_confirmation"
                            label={t('field.passwordConfirm')}
                            error={errors.password_confirmation}
                        >
                            <PasswordInput
                                name="password_confirmation"
                                autoComplete="new-password"
                                required
                            />
                        </Field>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="justify-self-start"
                        >
                            {t('settings.save')}
                        </Button>
                    </>
                )}
            </Form>
        </div>
    );
}
