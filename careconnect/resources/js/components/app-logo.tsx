import { HeartPulse } from 'lucide-react';

export default function AppLogo() {
    return (
        <>
            <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <HeartPulse className="size-5" aria-hidden />
            </span>
            <span className="ml-2 font-semibold">CareConnect</span>
        </>
    );
}
