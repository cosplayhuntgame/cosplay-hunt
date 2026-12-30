/** Card with a label and a large number, below the instructions on the big screen. */
export function StatCard({ label, children }) {
    return (
        <div className="card-shell min-w-0 bg-parchment/5 px-[0.9vw] py-[1.2vh] font-mono">
            <p className="whitespace-nowrap text-[min(0.85vw,1.5vh)] font-bold uppercase tracking-[0.2em] text-flare">
                {label}
            </p>
            <p className="mt-[1.5vh] whitespace-nowrap text-right text-[min(2.6vw,4.7vh)] font-black leading-none text-parchment/75 tabular-nums">
                {children}
            </p>
        </div>
    );
}
