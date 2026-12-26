import { Form, usePage } from '@inertiajs/react';
import { TextField } from '@/components/care/form';
import { Page, Panel } from '@/components/care/ui';
import { Field } from '@/components/field';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useI18n } from '@/i18n';
import { update as updatePassword } from '@/routes/password';
import { update } from '@/routes/profile';

export default function Settings() {
    const { t } = useI18n();
    const { user } = usePage().props.auth;
    const passwords = [
        ['current_password', 'field.passwordCurrent', 'current-password'],
        ['password', 'field.passwordNew', 'new-password'],
        ['password_confirmation', 'field.passwordConfirm', 'new-password'],
    ] as const;

    return (
        <Page title={t('nav.settings')}>
            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-2">
                <Panel title={t('settings.profile')}>
                    <Form
                        {...update.form()}
                        options={{ preserveScroll: true }}
                        className="grid gap-5"
                    >
                        {({ processing, errors }) => (
                            <>
                                <TextField
                                    name="name"
                                    label={t('field.name')}
                                    defaultValue={user?.name}
                                    error={errors.name}
                                    autoComplete="name"
                                    required
                                />
                                <TextField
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
                                    {processing && <Spinner />}
                                    {t('settings.save')}
                                </Button>
                            </>
                        )}
                    </Form>
                </Panel>
                <Panel title={t('settings.password')}>
                    <Form
                        {...updatePassword.form()}
                        options={{ preserveScroll: true }}
                        resetOnSuccess
                        resetOnError
                        className="grid gap-5"
                    >
                        {({ processing, errors }) => (
                            <>
                                {passwords.map(
                                    ([name, label, autoComplete]) => (
                                        <Field
                                            key={name}
                                            name={name}
                                            label={t(label)}
                                            error={errors[name]}
                                        >
                                            <PasswordInput
                                                name={name}
                                                autoComplete={autoComplete}
                                                required
                                            />
                                        </Field>
                                    ),
                                )}
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="justify-self-start"
                                >
                                    {processing && <Spinner />}
                                    {t('settings.save')}
                                </Button>
                            </>
                        )}
                    </Form>
                </Panel>
            </div>
        </Page>
    );
}
