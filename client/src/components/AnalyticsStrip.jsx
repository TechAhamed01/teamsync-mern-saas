export default function AnalyticsStrip({ analytics }) {
    const cards = [
        {
            label: 'Total Tasks',
            value: analytics.total ?? 0,
            accent: 'text-slate-900',
            border: 'border-slate-200',
        },
        {
            label: 'To Do',
            value: analytics.byStatus?.todo ?? 0,
            accent: 'text-amber-600',
            border: 'border-amber-200',
        },
        {
            label: 'In Progress',
            value: analytics.byStatus?.in_progress ?? 0,
            accent: 'text-blue-600',
            border: 'border-blue-200',
        },
        {
            label: 'Done',
            value: analytics.byStatus?.done ?? 0,
            accent: 'text-emerald-600',
            border: 'border-emerald-200',
        },
    ];

    return (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {cards.map((card) => (
                <div
                    key={card.label}
                    className={`rounded-xl border ${card.border} bg-white p-4 shadow-sm`}
                >
                    <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                        {card.label}
                    </p>
                    <p className={`mt-1 text-2xl font-bold ${card.accent}`}>{card.value}</p>
                </div>
            ))}
        </div>
    );
}