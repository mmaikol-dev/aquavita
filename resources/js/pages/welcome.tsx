import { Head, Link, usePage } from '@inertiajs/react';
import { dashboard, login } from '@/routes';
import type { SharedData } from '@/types';

export default function Welcome() {
    const { auth } = usePage<SharedData>().props;

    return (
        <>
            <Head title="Aquavita">
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=instrument-sans:400,500,600"
                    rel="stylesheet"
                />
            </Head>
            <div className="relative flex min-h-screen flex-col items-center overflow-hidden bg-[#f6fbff] p-6 text-[#081a2b] lg:justify-center lg:p-8 dark:bg-[#04090f]">
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(94,169,255,0.24),transparent_55%),radial-gradient(circle_at_10%_30%,rgba(33,99,155,0.16),transparent_40%)]" />
                <div className="pointer-events-none absolute -left-24 top-12 h-56 w-56 rounded-full bg-[#e1f0ff] blur-3xl dark:bg-[#0c2238]" />
                <div className="pointer-events-none absolute -right-20 bottom-12 h-64 w-64 rounded-full bg-[#cfe7ff] blur-3xl dark:bg-[#0b1d2d]" />
                <header className="relative mb-6 w-full max-w-[360px] text-sm not-has-[nav]:hidden lg:max-w-5xl">
                    <nav className="flex items-center justify-end gap-4">
                        {auth.user ? (
                            <Link
                                href={dashboard()}
                                className="inline-block rounded-sm border border-[#19140035] px-5 py-1.5 text-sm leading-normal text-[#1b1b18] hover:border-[#1915014a] dark:border-[#3E3E3A] dark:text-[#EDEDEC] dark:hover:border-[#62605b]"
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <Link
                                href={login()}
                                className="inline-block rounded-sm border border-transparent px-5 py-1.5 text-sm leading-normal text-[#1b1b18] hover:border-[#19140035] dark:text-[#EDEDEC] dark:hover:border-[#3E3E3A]"
                            >
                                Log in
                            </Link>
                        )}
                    </nav>
                </header>
                <div className="relative flex w-full items-center justify-center opacity-100 transition-opacity duration-750 lg:grow starting:opacity-0">
                    <main className="grid w-full max-w-[360px] grid-cols-1 gap-6 lg:max-w-5xl lg:grid-cols-[1.15fr_0.85fr]">
                        <section className="relative overflow-hidden rounded-[28px] border border-white/60 bg-white/70 p-7 shadow-[0_24px_80px_-60px_rgba(12,40,64,0.6)] backdrop-blur lg:p-12 dark:border-white/10 dark:bg-[#0c121a]/80">
                            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#b9d7f2] bg-white px-3 py-1 text-[11px] uppercase tracking-[0.25em] text-[#1d4c7b] dark:border-[#1d3a55] dark:bg-[#0f1b28] dark:text-[#9cc2f0]">
                                Aquavita Maintenance
                            </div>
                            <h1 className="text-[28px] font-semibold leading-tight text-[#0c2742] lg:text-[34px] dark:text-[#e7f1ff]">
                                Total care for critical water systems.
                            </h1>
                            <p className="mt-4 text-sm leading-6 text-[#3c5c7a] dark:text-[#b4c9e0]">
                                We keep infrastructure stable with preventative
                                service, rapid repairs, and documentation that
                                stands up to audits. Your water stays clean,
                                compliant, and flowing.
                            </p>
                            <div className="mt-7 grid grid-cols-1 gap-4 text-sm text-[#12324f] lg:grid-cols-3 dark:text-[#c5d6ea]">
                                <div className="rounded-2xl border border-[#d7e7f7] bg-white px-4 py-4 shadow-sm dark:border-[#183049] dark:bg-[#0b1522]">
                                    <div className="text-xs uppercase tracking-[0.2em] text-[#4f779b] dark:text-[#7fb2e1]">
                                        Prevent
                                    </div>
                                    <div className="mt-2 font-medium">
                                        Scheduled inspections and performance
                                        reports.
                                    </div>
                                </div>
                                <div className="rounded-2xl border border-[#d7e7f7] bg-white px-4 py-4 shadow-sm dark:border-[#183049] dark:bg-[#0b1522]">
                                    <div className="text-xs uppercase tracking-[0.2em] text-[#4f779b] dark:text-[#7fb2e1]">
                                        Respond
                                    </div>
                                    <div className="mt-2 font-medium">
                                        Emergency repairs with clear escalation
                                        paths.
                                    </div>
                                </div>
                                <div className="rounded-2xl border border-[#d7e7f7] bg-white px-4 py-4 shadow-sm dark:border-[#183049] dark:bg-[#0b1522]">
                                    <div className="text-xs uppercase tracking-[0.2em] text-[#4f779b] dark:text-[#7fb2e1]">
                                        Comply
                                    </div>
                                    <div className="mt-2 font-medium">
                                        Documentation built for regulators.
                                    </div>
                                </div>
                            </div>
                            <div className="mt-8 flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.2em] text-[#5b7fa1] dark:text-[#86a7c6]">
                                <span className="rounded-full border border-[#cbe1f6] px-3 py-1 dark:border-[#1f3850]">
                                    24/7 Monitoring
                                </span>
                                <span className="rounded-full border border-[#cbe1f6] px-3 py-1 dark:border-[#1f3850]">
                                    Field Ready Teams
                                </span>
                                <span className="rounded-full border border-[#cbe1f6] px-3 py-1 dark:border-[#1f3850]">
                                    Asset Tracking
                                </span>
                            </div>
                        </section>
                        <aside className="relative overflow-hidden rounded-[28px] bg-[#071a2c] p-7 text-white shadow-[0_30px_80px_-60px_rgba(6,18,34,0.9)] lg:p-10">
                            <div className="absolute inset-0 bg-[linear-gradient(145deg,rgba(61,151,228,0.22),rgba(7,26,44,0.05))]" />
                            <div className="relative flex h-full flex-col justify-between gap-8">
                                <div>
                                    <div className="text-xs uppercase tracking-[0.25em] text-[#8bc0f4]">
                                        Operations View
                                    </div>
                                    <h2 className="mt-4 text-[24px] font-semibold leading-snug">
                                        Every site. Every shift. One dashboard.
                                    </h2>
                                    <p className="mt-4 text-sm text-[#c7ddf7]">
                                        Live alerts, technician dispatch, and
                                        service history in a single view built
                                        for facilities teams.
                                    </p>
                                </div>
                                <div className="grid gap-4 text-sm">
                                    <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-4">
                                        <div className="text-xs uppercase tracking-[0.2em] text-[#9cc9f3]">
                                            Response
                                        </div>
                                        <div className="mt-2 font-medium text-white">
                                            Average dispatch within 2 hours.
                                        </div>
                                    </div>
                                    <div className="rounded-2xl border border-white/10 bg-white/10 px-4 py-4">
                                        <div className="text-xs uppercase tracking-[0.2em] text-[#9cc9f3]">
                                            Visibility
                                        </div>
                                        <div className="mt-2 font-medium text-white">
                                            Monthly reports with compliance
                                            summaries.
                                        </div>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 text-xs text-[#a8c8ef]">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
                                        <svg
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                            className="h-5 w-5"
                                        >
                                            <path
                                                d="M12 2.5C8.5 7 6 10.2 6 13.5C6 17.1 8.9 20 12.5 20C16.1 20 19 17.1 19 13.5C19 10.1 15.8 6.9 12 2.5Z"
                                                stroke="currentColor"
                                                strokeWidth={1.5}
                                            />
                                            <path
                                                d="M9 14.2C9.7 15.5 10.9 16.4 12.5 16.4"
                                                stroke="currentColor"
                                                strokeWidth={1.5}
                                                strokeLinecap="round"
                                            />
                                        </svg>
                                    </div>
                                    Clean water, clear reporting, consistent
                                    service.
                                </div>
                            </div>
                        </aside>
                    </main>
                </div>
            </div>
        </>
    );
}
