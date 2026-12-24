import PulseBlock from "./PulseBlock";

type DetailViewLoadingProps = {
    showMedia?: boolean;
};

function DetailViewLoading({ showMedia = false }: DetailViewLoadingProps) {
    return (
        <div className="rounded-xl border border-highlight bg-light-thirdary p-6 shadow-lg">
            <div className="mb-4 flex flex-wrap gap-2">
                <div className="h-7 w-24 overflow-hidden rounded-full">
                    <PulseBlock />
                </div>

                <div className="h-7 w-28 overflow-hidden rounded-full">
                    <PulseBlock />
                </div>
            </div>

            <div className="mb-3 h-9 w-2/3 overflow-hidden rounded-md">
                <PulseBlock />
            </div>

            <div className="mb-4 flex flex-wrap gap-4">
                <div className="h-5 w-36 overflow-hidden rounded-md">
                    <PulseBlock />
                </div>

                <div className="h-5 w-44 overflow-hidden rounded-md">
                    <PulseBlock />
                </div>
            </div>

            <div className="mb-6 flex flex-col gap-2">
                <div className="h-4 w-full overflow-hidden rounded-md">
                    <PulseBlock />
                </div>

                <div className="h-4 w-5/6 overflow-hidden rounded-md">
                    <PulseBlock />
                </div>
            </div>

            <hr className="border-highlight my-6" />

            {showMedia ? (
                <>
                    <div className="mb-5 h-[380px] w-full overflow-hidden rounded-lg border border-highlight">
                        <PulseBlock />
                    </div>

                    <hr className="border-highlight my-5" />
                </>
            ) : null}

            <div className="mb-3 h-7 w-48 overflow-hidden rounded-md">
                <PulseBlock />
            </div>

            <div className="flex flex-col gap-2">
                <div className="h-4 w-full overflow-hidden rounded-md">
                    <PulseBlock />
                </div>

                <div className="h-4 w-11/12 overflow-hidden rounded-md">
                    <PulseBlock />
                </div>

                <div className="h-4 w-4/5 overflow-hidden rounded-md">
                    <PulseBlock />
                </div>
            </div>

            <hr className="border-highlight my-5" />

            <div className="mb-3 h-7 w-36 overflow-hidden rounded-md">
                <PulseBlock />
            </div>

            <div className="flex flex-wrap gap-2">
                <div className="h-7 w-20 overflow-hidden rounded-full">
                    <PulseBlock />
                </div>

                <div className="h-7 w-24 overflow-hidden rounded-full">
                    <PulseBlock />
                </div>

                <div className="h-7 w-16 overflow-hidden rounded-full">
                    <PulseBlock />
                </div>
            </div>
        </div>
    );
}

export default DetailViewLoading;
