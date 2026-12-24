import { LuMapPin, LuCalendar, LuFileText, LuFileBadge } from "react-icons/lu";

import type { Experience } from "../../api/experience/types";
import { formatDateRange } from "../../util/formatDateRange";
import ExperienceActions from "./ExperienceActions";
import Authenticated from "../auth/Authenticated";

type ExperienceViewHeaderProps = {
    experience: Experience;
    onDelete: (id: string) => void;
    onUpdate: (experience: Experience) => void;
};

function ExperienceViewHeader({
    experience,
    onDelete,
    onUpdate,
}: ExperienceViewHeaderProps) {
    const isCurrentRole = !experience.endDate;

    return (
        <div className="relative">
            <div className="-mt-7 mb-2 -me-7! relative h-5">
                <Authenticated>
                    <ExperienceActions
                        experience={experience}
                        onDelete={onDelete}
                        onUpdate={onUpdate}
                    />
                </Authenticated>
            </div>

            {/* Top badges */}
            <div className="flex items-center justify-between gap-3 flex-wrap mb-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-sm font-semibold text-primary">
                    {experience.designation}
                </span>

                {isCurrentRole ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary px-3 py-1 text-sm font-semibold text-primary">
                        <span className="h-2 w-2 rounded-full bg-primary animate-pulse-soft" />
                        Current Role
                    </span>
                ) : null}
            </div>

            {/* Company name */}
            <h1 className="text-3xl font-bold text-primary mb-3">
                {experience.companyName}
            </h1>

            {/* Location and dates */}
            <div className="flex items-center gap-6 text-sm text-primary/70 mb-4 flex-wrap">
                <span className="flex items-center gap-1.5">
                    <LuMapPin className="shrink-0" />
                    {experience.location}
                </span>

                <span className="flex items-center gap-1.5">
                    <LuCalendar className="shrink-0" />
                    {formatDateRange(experience.startDate, experience.endDate)}
                </span>
            </div>

            {/* Certificate links */}
            {experience.expCertificate || experience.condCertificate ? (
                <div className="flex flex-wrap gap-3">
                    {experience.expCertificate ? (
                        <a
                            href={experience.expCertificate.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-secondary! hover:text-secondary-lighter! transition-colors"
                        >
                            <LuFileBadge />
                            Experience Certificate
                        </a>
                    ) : null}

                    {experience.condCertificate ? (
                        <a
                            href={experience.condCertificate.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary-lighter"
                        >
                            <LuFileText />
                            Conduct Certificate
                        </a>
                    ) : null}
                </div>
            ) : null}
        </div>
    );
}

export default ExperienceViewHeader;
