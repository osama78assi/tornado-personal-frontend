import { Link } from "react-router-dom";
import { LuMapPin, LuCalendar } from "react-icons/lu";

import type { Experience } from "../../api/experience/types";
import { formatDateRange } from "../../util/formatDateRange";
import ExperienceActions from "./ExperienceActions";
import HighlightItems from "./HighlightItems";
import AssociatedSkills from "../skill/AssociatedSkills";
import Authenticated from "../auth/Authenticated";

type ExperienceCardProps = {
    experience: Experience;
    onDelete: (id: string) => void;
    onUpdate: (experience: Experience) => void;
};

function ExperienceCard({
    experience,
    onDelete,
    onUpdate,
}: ExperienceCardProps) {
    const isCurrentRole = !experience.endDate;

    return (
        <div className="relative w-full rounded-xl border border-highlight bg-light-secondary p-5 pt-7 transition-[transform_backgroun-color] duration-100 hover:bg-light-highlight">
            <Authenticated>
                <ExperienceActions
                    experience={experience}
                    onDelete={onDelete}
                    onUpdate={onUpdate}
                />
            </Authenticated>

            {/* Top badges row */}
            <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-xs font-semibold text-primary">
                    {experience.designation}
                </span>

                {isCurrentRole ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary px-3 py-1 text-xs font-semibold text-primary">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse-soft" />
                        Current Role
                    </span>
                ) : null}
            </div>

            {/* Company name */}
            <h2 className="text-xl font-bold text-primary mb-2">
                {experience.companyName}
            </h2>

            {/* Location and date */}
            <div className="flex items-center gap-4 text-sm text-primary/70 mb-4 flex-wrap">
                <span className="flex items-center gap-1">
                    <LuMapPin className="shrink-0" />
                    {experience.location}
                </span>

                <span className="flex items-center gap-1">
                    <LuCalendar className="shrink-0" />
                    {formatDateRange(experience.startDate, experience.endDate)}
                </span>
            </div>

            {/* Highlights */}

            {experience.highlights.length > 0 ? (
                <>
                    <hr className="border-highlight mb-4" />
                    <HighlightItems experience={experience} />
                </>
            ) : null}

            {/* Skill tags */}
            {experience.skills.length > 0 ? (
                <>
                    <hr className="border-highlight mb-4" />
                    <div className="mb-4">
                        <AssociatedSkills skills={experience.skills} />
                    </div>
                </>
            ) : null}

            {/* Read more button */}
            <Link
                to={`/portfolio/experience/${experience.id}`}
                className="mt-1 inline-block w-full text-center rounded-lg border border-highlight bg-light-secondary px-5 py-2 text-sm text-secondary! font-medium shadow-sm transition-colors! duration-500 hover:border-primary! hover:bg-primary! hover:text-white!"
            >
                Read more
            </Link>
        </div>
    );
}

export default ExperienceCard;
