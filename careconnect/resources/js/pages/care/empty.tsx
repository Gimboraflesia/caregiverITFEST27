import { Link, usePage } from '@inertiajs/react';
import { NotebookPen } from 'lucide-react';
import { Empty, Page } from '@/components/care/ui';
import { Button } from '@/components/ui/button';
import { useI18n } from '@/i18n';
import { index as bookings } from '@/routes/bookings';
import { index as caregivers } from '@/routes/caregivers';

export default function CareEmpty() {
    const { t } = useI18n();
    const isFamily = usePage().props.auth.user!.role === 'seeker';

    return (
        <Page title={t('menu.care')}>
            <Empty
                icon={NotebookPen}
                title={t('care.none')}
                text={t(isFamily ? 'care.noneFamily' : 'care.noneCaregiver')}
                action={
                    <Button asChild size="lg">
                        <Link href={isFamily ? caregivers() : bookings()}>
                            {t(isFamily ? 'menu.caregivers' : 'menu.bookings')}
                        </Link>
                    </Button>
                }
            />
        </Page>
    );
}
