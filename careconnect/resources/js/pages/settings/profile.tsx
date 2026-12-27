import { Form, useForm, usePage } from '@inertiajs/react';
import { TextField } from '@/components/care/form';
import { Page, Panel } from '@/components/care/ui';
import { Field } from '@/components/field';
import PasswordInput from '@/components/password-input';
import { PasswordMeter } from '@/components/password-meter';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useI18n } from '@/i18n';
import { passwordLevel } from '@/lib/password';
import { update as updatePassword } from '@/routes/password';
import { update } from '@/routes/profile';

const PASSWORDS = [
    ['current_password', 'field.passwordCurrent', 'current-password'],
    ['password', 'field.passwordNew', 'new-password'],
    ['password_confirmation', 'field.passwordConfirm', 'new-password'],
] as const;

export default function Settings() {
    const { t } = useI18n();
    const { user } = usePage().props.auth;
    const form = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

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
                                    className="sm:justify-self-start"
                                >
                                    {processing && <Spinner />}
                                    {t('settings.save')}
                                </Button>
                            </>
                        )}
                    </Form>
                </Panel>
                <Panel title={t('settings.password')}>
                    <form
                        className="grid gap-5"
                        onSubmit={(e) => {
                            e.preventDefault();
                            form.submit(updatePassword(), {
                                preserveScroll: true,
                                onSuccess: () => form.reset(),
                            });
                        }}
                    >
                        {PASSWORDS.map(([name, label, autoComplete]) => (
                            <Field
                                key={name}
                                name={name}
                                label={t(label)}
                                error={form.errors[name]}
                            >
                                <PasswordInput
                                    name={name}
                                    autoComplete={autoComplete}
                                    required
                                    className="h-11 rounded-xl pr-11"
                                    aria-invalid={Boolean(form.errors[name])}
                                    aria-describedby={
                                        name === 'password'
                                            ? 'password-meter'
                                            : undefined
                                    }
                                    value={form.data[name]}
                                    onChange={(e) => {
                                        form.setData(name, e.target.value);
                                        form.clearErrors(name);
                                    }}
                                />
                                {name === 'password' && (
                                    <PasswordMeter
                                        id="password-meter"
                                        value={form.data.password}
                                    />
                                )}
                            </Field>
                        ))}
                        <Button
                            type="submit"
                            disabled={
                                form.processing ||
                                passwordLevel(form.data.password) !== 'good'
                            }
                            className="sm:justify-self-start"
                        >
                            {form.processing && <Spinner />}
                            {t('settings.save')}
                        </Button>
                    </form>
                </Panel>
            </div>
        </Page>
    );
}
