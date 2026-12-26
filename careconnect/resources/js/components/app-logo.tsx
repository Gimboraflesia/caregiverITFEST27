/** Rumah berisi hati: perawatan yang datang ke rumah. */
export default function AppLogo() {
    return (
        <>
            <svg
                viewBox="0 0 40 40"
                className="size-10 shrink-0 group-data-[collapsible=icon]:size-8"
                aria-hidden="true"
            >
                <g
                    className="stroke-primary"
                    fill="none"
                    strokeWidth="2.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M4 19 20 5l16 14" />
                    <path d="M8.5 16v15a4 4 0 0 0 4 4h15a4 4 0 0 0 4-4V16" />
                </g>
                <path
                    className="fill-coral"
                    d="M20 30.5s-7-4.2-7-8.9a3.9 3.9 0 0 1 7-2.3 3.9 3.9 0 0 1 7 2.3c0 4.7-7 8.9-7 8.9Z"
                />
            </svg>
            <span className="ml-2 text-xl font-extrabold tracking-tight group-data-[collapsible=icon]:hidden">
                Care<span className="text-primary">Connect</span>
            </span>
        </>
    );
}
