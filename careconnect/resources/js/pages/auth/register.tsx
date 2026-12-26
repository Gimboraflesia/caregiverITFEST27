import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import { ChoiceGroup, Field } from '@/components/field';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useI18n } from '@/i18n';
import type { Shift, Weekday } from '@/lib/types';
import { login } from '@/routes';
import { store } from '@/routes/register';

type Named = { id: string; name_en: string; name_id: string };
type Props = {
    passwordRules: string;
    areas: { id: string; name: string }[];
    categories: Named[];
    needs: Named[];
};

const DAYS: Weekday[] = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const SHIFTS: Shift[] = ['morning', 'afternoon', 'evening', 'night'];
const CHECKS = ['identity', 'background', 'certificate', 'references'] as const;
const CONTROL =
    'min-h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-base md:text-sm';

/** Satu halaman sementara. Tahapan 3 dan 4 langkah dipasang bersama desain barunya. */
export default function Register(props: Props) {
    const { t, named } = useI18n();
    const [isCaregiver, setIsCaregiver] = useState(false);
    const areas = props.areas.map((a) => ({ value: a.id, label: a.name }));
    const options = (items: Named[]) =>
        items.map((item) => ({ value: item.id, label: named(item) }));

    return (
        <>
            <Head title={t('auth.register')} />
            <Form
                {...store.form()}
                resetOnSuccess={['password', 'password_confirmation']}
                className="grid gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <Field
                            name="role"
                            label={t('auth.role')}
                            error={errors.role}
                        >
                            <select
                                id="role"
                                name="role"
                                className={CONTROL}
                                value={isCaregiver ? 'caregiver' : 'seeker'}
                                onChange={(e) =>
                                    setIsCaregiver(
                                        e.target.value === 'caregiver',
                                    )
                                }
                            >
                                <option value="seeker">
                                    {t('auth.role.seeker')}
                                </option>
                                <option value="caregiver">
                                    {t('auth.role.caregiver')}
                                </option>
                            </select>
                        </Field>
                        <Field
                            name="name"
                            label={t('field.name')}
                            error={errors.name}
                            autoComplete="name"
                            required
                        />
                        <Field
                            name="email"
                            type="email"
                            label={t('field.email')}
                            error={errors.email}
                            autoComplete="email"
                            required
                        />
                        <Field
                            name="phone"
                            type="tel"
                            label={t('field.phone')}
                            error={errors.phone}
                            autoComplete="tel"
                            required
                        />
                        {isCaregiver ? (
                            <>
                                <Field
                                    name="headline"
                                    label={t('field.headline')}
                                    error={errors.headline}
                                    maxLength={110}
                                    required
                                />
                                <Field
                                    name="bio"
                                    label={t('field.bio')}
                                    error={errors.bio}
                                >
                                    <textarea
                                        id="bio"
                                        name="bio"
                                        rows={4}
                                        minLength={20}
                                        maxLength={2000}
                                        className={CONTROL}
                                        required
                                    />
                                </Field>
                                <Field
                                    name="years_exp"
                                    type="number"
                                    min={0}
                                    max={50}
                                    label={t('field.years')}
                                    error={errors.years_exp}
                                    required
                                />
                                <Field
                                    name="rate"
                                    type="number"
                                    min={30000}
                                    max={300000}
                                    step={1000}
                                    label={t('field.rate')}
                                    error={errors.rate}
                                    required
                                />
                                <ChoiceGroup
                                    name="categories"
                                    label={t('field.category')}
                                    choices={options(props.categories)}
                                    error={errors.categories}
                                />
                                <ChoiceGroup
                                    name="skills"
                                    label={t('field.skills')}
                                    choices={options(props.needs)}
                                    error={errors.skills}
                                />
                                <ChoiceGroup
                                    name="areas"
                                    label={t('field.areas')}
                                    choices={areas}
                                    error={errors.areas}
                                />
                                <div className="grid gap-4">
                                    <p className="text-sm font-medium">
                                        {t('field.availability')}
                                    </p>
                                    {DAYS.map((day) => (
                                        <ChoiceGroup
                                            key={day}
                                            name={`availability[${day}]`}
                                            label={t(`day.${day}`)}
                                            choices={SHIFTS.map((shift) => ({
                                                value: shift,
                                                label: t(`shift.${shift}`),
                                            }))}
                                            error={
                                                errors[`availability.${day}`]
                                            }
                                        />
                                    ))}
                                    {errors.availability && (
                                        <p
                                            role="alert"
                                            className="text-sm text-red-600 dark:text-red-400"
                                        >
                                            {errors.availability}
                                        </p>
                                    )}
                                </div>
                                <ChoiceGroup
                                    name="checks"
                                    label={t('field.checks')}
                                    choices={CHECKS.map((kind) => ({
                                        value: kind,
                                        label: t(`check.${kind}`),
                                    }))}
                                    error={errors.checks}
                                />
                            </>
                        ) : (
                            <Field
                                name="area_id"
                                label={t('field.area')}
                                error={errors.area_id}
                            >
                                <select
                                    id="area_id"
                                    name="area_id"
                                    className={CONTROL}
                                    defaultValue=""
                                    required
                                >
                                    <option value="">
                                        {t('field.choose')}
                                    </option>
                                    {areas.map((area) => (
                                        <option
                                            key={area.value}
                                            value={area.value}
                                        >
                                            {area.label}
                                        </option>
                                    ))}
                                </select>
                            </Field>
                        )}
                        <Field
                            name="password"
                            label={t('field.password')}
                            error={errors.password}
                        >
                            <PasswordInput
                                name="password"
                                autoComplete="new-password"
                                passwordrules={props.passwordRules}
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
                                passwordrules={props.passwordRules}
                                required
                            />
                        </Field>
                        <Button type="submit" disabled={processing}>
                            {processing && <Spinner />}
                            {t('auth.register')}
                        </Button>
                    </>
                )}
            </Form>
            <p className="text-center text-sm text-muted-foreground">
                {t('auth.hasAccount')}{' '}
                <TextLink href={login()}>{t('auth.login')}</TextLink>
            </p>
        </>
    );
}

Register.layout = { title: 'auth.register', description: 'auth.registerText' };
