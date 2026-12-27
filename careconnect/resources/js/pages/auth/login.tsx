import { Form, Head, usePage } from '@inertiajs/react';
import { useState } from 'react';
import { Field } from '@/components/field';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useChecks } from '@/hooks/use-checks';
import { useI18n } from '@/i18n';
import { register } from '@/routes';
import { store } from '@/routes/login';

export default function Login() {
    const { t } = useI18n();
    const check = useChecks();
    const [emailError, setEmailError] = useState<string>();
    // Kartu akun demo di beranda mengirim emailnya lewat alamat.
    const email = new URLSearchParams(usePage().url.split('?')[1]).get('email');

    return (
        <>
            <Head title={t('auth.login')} />
            <Form
                {...store.form()}
                resetOnSuccess={['password']}
                className="grid gap-6"
            >
                {({ processing, errors, clearErrors }) => (
                    <>
                        <Field
                            name="email"
                            type="email"
                            label={t('field.email')}
                            error={emailError ?? errors.email}
                            defaultValue={email ?? ''}
                            autoComplete="email"
                            onBlur={(e) =>
                                setEmailError(
                                    e.target.value
                                        ? check.email(e.target.value)
                                        : undefined,
                                )
                            }
                            onChange={(e) => {
                                clearErrors('email');
                                if (emailError)
                                    setEmailError(check.email(e.target.value));
                            }}
                            required
                        />
                        <Field
                            name="password"
                            label={t('field.password')}
                            error={errors.password}
                        >
                            <PasswordInput
                                name="password"
                                autoComplete="current-password"
                                required
                            />
                        </Field>
                        <div className="flex items-center gap-3">
                            <Checkbox id="remember" name="remember" />
                            <Label htmlFor="remember">
                                {t('auth.remember')}
                            </Label>
                        </div>
                        <Button type="submit" disabled={processing}>
                            {processing && <Spinner />}
                            {t('auth.login')}
                        </Button>
                    </>
                )}
            </Form>
            <p className="text-center text-sm text-muted-foreground">
                {t('auth.noAccount')}{' '}
                <TextLink href={register()}>{t('auth.register')}</TextLink>
            </p>
        </>
    );
}

Login.layout = { title: 'auth.login', description: 'auth.loginText' };
