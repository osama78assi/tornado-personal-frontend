function FullPageLoading({ full = false }: { full?: boolean }) {
    return (
        <div
            className={`flex h-full ${full ? "h-dvh!" : "min-h-[30rem]"} w-full items-center justify-center rounded-xl border border-highlight bg-light-secondary shadow-lg`}
        >
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-highlight border-t-primary" />
        </div>
    );
}

export default FullPageLoading;
