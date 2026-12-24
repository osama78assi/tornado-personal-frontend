import { Button } from "antd";
import type { ReactNode } from "react";
import { IoReloadOutline } from "react-icons/io5";

export default function InlineError({
    children,
    onReload,
}: {
    children: ReactNode;
    onReload?: (...args: any) => any;
}) {
    return (
        <div className={["text-red-400 bg-red-200 p-1 rounded-sm text-[1.1rem] w-[98%] self-center", onReload ? "flex items-center justify-between px-3" : ""].join(" ")}>
            {children}
            {onReload ? (
                <Button
                    aria-label={"Reload data"}
                    icon={<IoReloadOutline />}
                    type={"primary"}
                    className={"bg-primary! hover:bg-primary-lighter!"}
                    onClick={onReload}
                >
                    Reload
                </Button>
            ) : null}
        </div>
    );
}
