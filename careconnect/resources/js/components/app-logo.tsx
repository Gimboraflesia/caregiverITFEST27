/** Rumah berisi dua orang: pendamping di samping yang dirawat. */
export default function AppLogo() {
    return (
        <>
            <svg
                viewBox="10 6 180 185"
                className="size-9 shrink-0 min-[360px]:size-10"
                aria-hidden="true"
            >
                <path
                    className="fill-primary"
                    d="M85 17a23 23 0 0 1 30 0l61 51.5a24 24 0 0 1 8.5 18.4V160a26 26 0 0 1-26 26h-117a26 26 0 0 1-26-26V86.9a24 24 0 0 1 8.5-18.4Z"
                />
                <g className="fill-white">
                    <circle cx="83" cy="76" r="20" />
                    <path d="M45 186v-43a38 38 0 0 1 76 0v43" />
                </g>
                <g className="fill-[#f0a23b] stroke-primary">
                    <path
                        strokeWidth="18"
                        paintOrder="stroke"
                        d="M104 186v-23a25 25 0 0 1 50 0v23"
                    />
                    <circle
                        cx="129"
                        cy="114"
                        r="15.5"
                        strokeWidth="14"
                        paintOrder="stroke"
                    />
                </g>
            </svg>
            <span className="ml-2 text-lg font-extrabold tracking-tight min-[360px]:text-xl">
                Care<span className="text-primary">Connect</span>
            </span>
        </>
    );
}
