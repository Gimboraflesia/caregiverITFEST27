import { Head, useForm } from '@inertiajs/react';
import { AvailabilityGrid } from '@/components/care/availability-grid';
import {
    AreaField,
    Choices,
    SelectField,
    TextField,
} from '@/components/care/form';
import { ReviewRow, Wizard, type Step } from '@/components/care/wizard';
import { Field } from '@/components/field';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { useChecks } from '@/hooks/use-checks';
import { useReference } from '@/hooks/use-reference';
import { useI18n } from '@/i18n';
import { CHECK_KINDS, type Availability, type CheckKind } from '@/lib/types';
import { login } from '@/routes';
import { store } from '@/routes/register';

const ROLES = ['seeker', 'caregiver'] as const;

export default function Register({ passwordRules }: { passwordRules: string }) {
    const { t, money, list } = useI18n();
    const { areas, needs, activeCategories, areaName, needName, categoryName } =
        useReference();
    const check = useChecks();
    const form = useForm({
        role: 'seeker' as (typeof ROLES)[number],
        name: '',
        email: '',
        phone: '',
        password: '',
        password_confirmation: '',
        area_id: '',
        headline: '',
        bio: '',
        years_exp: '',
        rate: '',
        categories: [] as string[],
        skills: [] as string[],
        areas: [] as string[],
        availability: {} as Availability,
        checks: [] as CheckKind[],
    });
    const { data, setData, errors } = form;
    const isCaregiver = data.role === 'caregiver';
    const areaOptions = areas.map((a) => ({ value: a.id, label: a.name }));
    const text = (
        name:
            | 'name'
            | 'email'
            | 'phone'
            | 'headline'
            | 'bio'
            | 'years_exp'
            | 'rate',
    ) => ({
        name,
        value: data[name],
        onChange: (e: { target: { value: string } }) =>
            setData(name, e.target.value),
        error: errors[name],
    });
    const password = (
        name: 'password' | 'password_confirmation',
        label: string,
    ) => (
        <Field name={name} label={label} error={errors[name]}>
            <PasswordInput
                name={name}
                autoComplete="new-password"
                passwordrules={passwordRules}
                className="h-11 rounded-xl pr-11"
                aria-invalid={Boolean(errors[name])}
                value={data[name]}
                onChange={(e) => setData(name, e.target.value)}
            />
        </Field>
    );

    const account: Step = {
        title: t('auth.step.account'),
        fields: ['role', 'name', 'email', 'password'],
        check: () => ({
            name: check.filled(data.name),
            email: check.email(data.email),
            password:
                data.password.length < 8 ? t('form.passwordShort') : undefined,
            password_confirmation:
                data.password !== data.password_confirmation
                    ? t('form.passwordMatch')
                    : undefined,
        }),
        content: (
            <>
                <fieldset>
                    <legend className="mb-2 text-sm font-medium">
                        {t('auth.role')}
                    </legend>
                    <div className="grid gap-3 sm:grid-cols-2">
                        {ROLES.map((role) => (
                            <label
                                key={role}
                                className="grid cursor-pointer gap-1 rounded-2xl border-2 bg-background p-4 transition-colors has-checked:border-primary has-checked:bg-primary/5 has-focus-visible:ring-[3px] has-focus-visible:ring-ring"
                            >
                                <input
                                    type="radio"
                                    name="role"
                                    value={role}
                                    checked={data.role === role}
                                    onChange={() => setData('role', role)}
                                    className="sr-only"
                                />
                                <span className="font-bold">
                                    {t(`auth.role.${role}`)}
                                </span>
                                <span className="text-sm text-muted-foreground">
                                    {t(`auth.role.${role}Text`)}
                                </span>
                            </label>
                        ))}
                    </div>
                </fieldset>
                <TextField
                    label={t('field.name')}
                    autoComplete="name"
                    {...text('name')}
                />
                <TextField
                    type="email"
                    label={t('field.email')}
                    autoComplete="email"
                    {...text('email')}
                />
                {password('password', t('field.password'))}
                {password('password_confirmation', t('field.passwordConfirm'))}
            </>
        ),
    };
    const phone = (
        <TextField
            type="tel"
            label={t('field.phone')}
            autoComplete="tel"
            {...text('phone')}
        />
    );
    const contact: Step = {
        title: t('auth.step.contact'),
        fields: ['phone', 'area_id'],
        check: () => ({
            phone: check.phone(data.phone),
            area_id: check.filled(data.area_id),
        }),
        content: (
            <>
                {phone}
                <SelectField
                    name="area_id"
                    label={t('field.area')}
                    empty={t('field.choose')}
                    options={areaOptions}
                    value={data.area_id}
                    onChange={(e) => setData('area_id', e.target.value)}
                    error={errors.area_id}
                />
            </>
        ),
    };
    const profile: Step = {
        title: t('auth.step.profile'),
        fields: ['phone', 'headline', 'bio', 'years_exp', 'rate'],
        check: () => ({
            phone: check.phone(data.phone),
            headline: check.filled(data.headline),
            bio: check.minText(data.bio, 20),
            years_exp: check.between(data.years_exp, 0, 50),
            rate: check.between(data.rate, 30000, 300000),
        }),
        content: (
            <>
                {phone}
                <TextField
                    label={t('field.headline')}
                    maxLength={110}
                    {...text('headline')}
                />
                <AreaField
                    label={t('field.bio')}
                    maxLength={2000}
                    {...text('bio')}
                />
                <div className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2">
                    <TextField
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={50}
                        label={t('field.years')}
                        {...text('years_exp')}
                    />
                    <TextField
                        type="number"
                        inputMode="numeric"
                        min={30000}
                        max={300000}
                        step={1000}
                        label={t('field.rate')}
                        {...text('rate')}
                    />
                </div>
            </>
        ),
    };
    const services: Step = {
        title: t('auth.step.services'),
        fields: ['categories', 'skills', 'areas', 'availability', 'checks'],
        check: () => ({
            categories: check.picked(data.categories),
            skills: check.picked(data.skills),
            areas: check.picked(data.areas),
            availability: check.picked(data.availability),
        }),
        content: (
            <>
                <Choices
                    name="categories"
                    label={t('field.category')}
                    options={activeCategories.map((c) => ({
                        value: c.id,
                        label: categoryName(c.id),
                    }))}
                    value={data.categories}
                    onChange={(value) => setData('categories', value)}
                    error={errors.categories}
                />
                <Choices
                    name="skills"
                    label={t('field.skills')}
                    options={needs.map((n) => ({
                        value: n.id,
                        label: needName(n.id),
                    }))}
                    value={data.skills}
                    onChange={(value) => setData('skills', value)}
                    error={errors.skills}
                />
                <Choices
                    name="areas"
                    label={t('field.areas')}
                    options={areaOptions}
                    value={data.areas}
                    onChange={(value) => setData('areas', value)}
                    error={errors.areas}
                />
                <div className="grid gap-2">
                    <p className="text-sm font-medium">
                        {t('field.availability')}
                    </p>
                    <p className="text-sm text-muted-foreground">
                        {t('auth.availabilityHint')}
                    </p>
                    <AvailabilityGrid
                        value={data.availability}
                        onChange={(value) => setData('availability', value)}
                    />
                    <InputError
                        role="alert"
                        message={errors.availability as string | undefined}
                    />
                </div>
                <Choices
                    name="checks"
                    label={`${t('field.checks')} (${t('form.optional').toLowerCase()})`}
                    hint={t('auth.checksHint')}
                    options={CHECK_KINDS.map((kind) => ({
                        value: kind,
                        label: t(`check.${kind}`),
                    }))}
                    value={data.checks}
                    onChange={(value) => setData('checks', value)}
                    error={errors.checks}
                />
            </>
        ),
    };
    const review: Step = {
        title: t('auth.step.review'),
        fields: [],
        content: (
            <div className="grid gap-3">
                <p className="text-muted-foreground">
                    {t(isCaregiver ? 'auth.caregiverNext' : 'auth.reviewText')}
                </p>
                <ReviewRow label={t('auth.role')}>
                    {t(`auth.role.${data.role}`)}
                </ReviewRow>
                <ReviewRow label={t('field.name')}>{data.name}</ReviewRow>
                <ReviewRow label={t('field.email')}>{data.email}</ReviewRow>
                <ReviewRow label={t('field.phone')}>{data.phone}</ReviewRow>
                {isCaregiver ? (
                    <>
                        <ReviewRow label={t('field.headline')}>
                            {data.headline}
                        </ReviewRow>
                        <ReviewRow label={t('compare.rate')}>
                            {money(Number(data.rate))}
                        </ReviewRow>
                        <ReviewRow label={t('field.category')}>
                            {list(data.categories.map(categoryName))}
                        </ReviewRow>
                        <ReviewRow label={t('field.skills')}>
                            {list(data.skills.map(needName))}
                        </ReviewRow>
                        <ReviewRow label={t('field.areas')}>
                            {list(data.areas.map(areaName))}
                        </ReviewRow>
                    </>
                ) : (
                    <ReviewRow label={t('field.area')}>
                        {areaName(data.area_id)}
                    </ReviewRow>
                )}
            </div>
        ),
    };

    return (
        <>
            <Head title={t('auth.register')} />
            <Wizard
                plain
                key={data.role}
                steps={
                    isCaregiver
                        ? [account, profile, services, review]
                        : [account, contact, review]
                }
                submitLabel={t('auth.register')}
                processing={form.processing}
                setErrors={(next) => {
                    form.clearErrors();
                    form.setError(next as never);
                }}
                onSubmit={(onError) => form.submit(store(), { onError })}
            />
            <p className="text-center text-sm text-muted-foreground">
                {t('auth.hasAccount')}{' '}
                <TextLink href={login()}>{t('auth.login')}</TextLink>
            </p>
        </>
    );
}

Register.layout = { title: 'auth.register', description: 'auth.registerText' };
