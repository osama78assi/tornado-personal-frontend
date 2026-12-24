type PulseBlockProps = {
    className?: string;
};

function PulseBlock({ className = "" }: PulseBlockProps) {
    return (
        <div
            className={`h-full w-full animate-pulse-soft bg-light-secondary ${className}`}
        />
    );
}

export default PulseBlock;
