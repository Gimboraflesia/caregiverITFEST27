import { Link, router, useForm, usePage } from '@inertiajs/react';
import { ExternalLink } from 'lucide-react';
import { AreaField, Choices, TextField } from '@/components/care/form';
import { RowsField } from '@/components/care/rows-field';
import { CheckBadge } from '@/components/care/status';
import { LinkTabs, Notice, Page, Panel } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';
import { useReference } from '@/hooks/use-reference';
import { useI18n, type TextKey } from '@/i18n';
import { CHECK_KINDS, type Passport } from '@/lib/types';
import { profile } from '@/routes/caregiver';
import { submit } from '@/routes/caregiver/checks';
import { update } from '@/routes/caregiver/profile';
import { show } from '@/routes/caregivers';

const TABS = ['profile', 'passport', 'checks'] as const;
const LANGUAGES = [
    'Indonesian',
    'English',
    'Javanese',
    'Sundanese',
    'Mandarin',
    'Arabic',
];

export default function CaregiverProfile({
    caregiver: c,
}: {
    caregiver: Passport;
}) {
    const { t } = useI18n();
    const { activeCategories, needs, areas, categoryName, needName } =
        useReference();
    const wanted = new URLSearchParams(usePage().url.split('?')[1]).get('tab');
    const tab = TABS.find((key) => key === wanted) ?? 'profile';
    const form = useForm({
        photo_url: c.photo_url,
        headline: c.headline,
        bio: c.bio,
        rate: String(c.rate),
        years_exp: String(c.years_exp),
        languages: c.languages,
        availability: c.availability,
        categories: c.categories,
        skills: c.skills,
        areas: c.areas,
        style: c.style,
        communication: c.communication,
        routine: c.routine.map((v) => [v]),
        boundaries: c.boundaries.map((v) => [v]),
        certs: c.certs.map((row) => row.map(String)),
        refs: c.refs.map((row) => [...row] as string[]),
    });
    const { data, setData } = form;
    const errors = form.errors as Record<string, string | undefined>;
    const text = (
        name:
            | 'photo_url'
            | 'headline'
            | 'bio'
            | 'rate'
            | 'years_exp'
            | 'style'
            | 'communication',
    ) => ({
        name,
        value: data[name],
        onChange: (e: { target: { value: string } }) =>
            setData(name, e.target.value),
        error: errors[name],
    });

    form.transform((values) => ({
        ...values,
        routine: values.routine.flat(),
        boundaries: values.boundaries.flat(),
    }));

    return (
        <Page
            title={t('menu.caregiverProfile')}
            description={t('profile.text')}
            actions={
                <Button asChild variant="outline">
                    <Link href={show(c.id)}>
                        <ExternalLink aria-hidden />
                        {t('profile.preview')}
                    </Link>
                </Button>
            }
        >
            <LinkTabs
                label={t('menu.caregiverProfile')}
                active={tab}
                tabs={TABS.map((key) => ({
                    key,
                    label: t(`profile.tab.${key}`),
                    href: profile({ query: { tab: key } }),
                }))}
            />
            {tab === 'checks' ? (
                <Panel title={t('passport.checks')}>
                    <p className="mb-5 max-w-prose text-muted-foreground">
                        {t('profile.checksText')}
                    </p>
                    <ul className="grid gap-5">
                        {CHECK_KINDS.map((kind) => {
                            const status = c.checks[kind] ?? 'none';
                            return (
                                <li
                                    key={kind}
                                    className="flex flex-wrap items-center justify-between gap-3 border-b pb-5 last:border-0 last:pb-0"
                                >
                                    <div className="min-w-0 flex-1 basis-56">
                                        <p className="font-semibold">
                                            {t(`check.${kind}`)}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            {t(`checkText.${kind}`)}
                                        </p>
                                    </div>
                                    {status === 'none' ||
                                    status === 'rejected' ? (
                                        <div className="flex flex-wrap items-center gap-3">
                                            <CheckBadge status={status} />
                                            <Button
                                                onClick={() =>
                                                    router.visit(submit(kind), {
                                                        preserveScroll: true,
                                                    })
                                                }
                                            >
                                                {t('profile.sendCheck')}
                                            </Button>
                                        </div>
                                    ) : (
                                        <CheckBadge status={status} />
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </Panel>
            ) : (
                <form
                    className="grid grid-cols-[minmax(0,1fr)] gap-6"
                    onSubmit={(e) => {
                        e.preventDefault();
                        form.submit(update(), {
                            preserveScroll: true,
                            onSuccess: () => form.setDefaults(),
                        });
                    }}
                >
                    {form.hasErrors && (
                        <Notice tone="bad">{Object.values(errors)[0]}</Notice>
                    )}
                    {tab === 'profile' ? (
                        <>
                            <Panel title={t('passport.about')}>
                                <div className="grid grid-cols-[minmax(0,1fr)] gap-5">
                                    <TextField
                                        label={t('field.headline')}
                                        maxLength={110}
                                        required
                                        {...text('headline')}
                                    />
                                    <AreaField
                                        label={t('field.bio')}
                                        minLength={20}
                                        maxLength={2000}
                                        rows={6}
                                        required
                                        {...text('bio')}
                                    />
                                    <div className="grid grid-cols-[minmax(0,1fr)] gap-5 sm:grid-cols-2">
                                        <TextField
                                            type="number"
                                            min={0}
                                            max={50}
                                            required
                                            label={t('field.years')}
                                            {...text('years_exp')}
                                        />
                                        <TextField
                                            type="number"
                                            min={30000}
                                            max={300000}
                                            step={1000}
                                            required
                                            label={t('field.rate')}
                                            {...text('rate')}
                                        />
                                    </div>
                                    <TextField
                                        type="url"
                                        maxLength={255}
                                        label={`${t('profile.photo')} (${t('form.optional').toLowerCase()})`}
                                        hint={t('profile.photoHint')}
                                        {...text('photo_url')}
                                    />
                                    <Choices
                                        name="languages"
                                        label={t('passport.languages')}
                                        options={LANGUAGES.map((l) => ({
                                            value: l,
                                            label: t(
                                                `language.${l}` as TextKey,
                                            ),
                                        }))}
                                        value={data.languages}
                                        onChange={(v) =>
                                            setData('languages', v)
                                        }
                                        error={errors.languages}
                                    />
                                </div>
                            </Panel>
                            <Panel title={t('auth.step.services')}>
                                <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
                                    <Choices
                                        name="categories"
                                        label={t('field.category')}
                                        options={activeCategories.map((x) => ({
                                            value: x.id,
                                            label: categoryName(x.id),
                                        }))}
                                        value={data.categories}
                                        onChange={(v) =>
                                            setData('categories', v)
                                        }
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
                                        onChange={(v) => setData('skills', v)}
                                        error={errors.skills}
                                    />
                                    <Choices
                                        name="areas"
                                        label={t('field.areas')}
                                        options={areas.map((a) => ({
                                            value: a.id,
                                            label: a.name,
                                        }))}
                                        value={data.areas}
                                        onChange={(v) => setData('areas', v)}
                                        error={errors.areas}
                                    />
                                </div>
                            </Panel>
                        </>
                    ) : (
                        <Panel title={t('passport.howIWork')}>
                            <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
                                <AreaField
                                    label={t('passport.style')}
                                    maxLength={1000}
                                    {...text('style')}
                                />
                                <AreaField
                                    label={t('passport.communication')}
                                    maxLength={1000}
                                    {...text('communication')}
                                />
                                {(['routine', 'boundaries'] as const).map(
                                    (name) => (
                                        <RowsField
                                            key={name}
                                            name={name}
                                            label={t(`passport.${name}`)}
                                            columns={[
                                                {
                                                    label: t(
                                                        `passport.${name}`,
                                                    ),
                                                    maxLength: 200,
                                                },
                                            ]}
                                            rows={data[name]}
                                            onChange={(v) => setData(name, v)}
                                            errors={errors}
                                        />
                                    ),
                                )}
                                <RowsField
                                    name="certs"
                                    label={t('passport.certs')}
                                    columns={[
                                        {
                                            label: t('profile.certName'),
                                            maxLength: 120,
                                        },
                                        {
                                            label: t('profile.certIssuer'),
                                            maxLength: 120,
                                        },
                                        {
                                            label: t('profile.certYear'),
                                            type: 'number',
                                        },
                                    ]}
                                    rows={data.certs}
                                    onChange={(v) => setData('certs', v)}
                                    errors={errors}
                                />
                                <RowsField
                                    name="refs"
                                    label={t('passport.refs')}
                                    columns={[
                                        {
                                            label: t('profile.refWho'),
                                            maxLength: 120,
                                        },
                                        {
                                            label: t('profile.refText'),
                                            maxLength: 500,
                                        },
                                    ]}
                                    rows={data.refs}
                                    onChange={(v) => setData('refs', v)}
                                    errors={errors}
                                />
                            </div>
                        </Panel>
                    )}
                    <Button
                        type="submit"
                        size="lg"
                        className="justify-self-start"
                        disabled={form.processing}
                    >
                        {form.processing && <Spinner />}
                        {t('profile.save')}
                    </Button>
                </form>
            )}
        </Page>
    );
}
