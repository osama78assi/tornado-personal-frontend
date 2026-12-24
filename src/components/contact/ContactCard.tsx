import type { MouseEvent, ReactNode } from "react";

type ContactCardProps = {
    title: string;
    icon: ReactNode;
    sentence: string;
    link: string;
    isLink: boolean;
    linkText?: string;
};

function ContactCard({
    title,
    icon,
    sentence,
    link,
    isLink,
    linkText,
}: ContactCardProps) {
    function handleLinkClick(event: MouseEvent<HTMLAnchorElement>) {
        if (!link) event.preventDefault();
    }

    return (
        <div className="block w-full min-w-0 rounded-xl border border-highlight bg-light-secondary p-3 transition-colors! duration-200 hover:bg-light-highlight!">
            <div className="flex min-w-0 h-full items-center gap-3">
                <div className="w-9 h-9 p-1 rounded-sm flex items-center justify-center text-xl shrink-0 bg-primary text-white">
                    {icon}
                </div>

                <div className="min-w-0 flex-1">
                    <h3 className="font-semibold text-primary text-sm max-w-full">
                        {title}
                    </h3>

                    <p className="mt-1 text-sm text-primary/70 wrap-anywhere">
                        {sentence ? `${sentence} ` : ""}
                        {isLink ? (
                            <a
                                href={link || undefined}
                                onClick={handleLinkClick}
                                target="_blank"
                                className="font-medium text-primary! underline underline-offset-2 hover:text-secondary!"
                            >
                                {linkText}
                            </a>
                        ) : (
                            <span className="font-medium text-secondary!">{link}</span>
                        )}
                    </p>
                </div>
            </div>
        </div>
    );
}

export default ContactCard;
