import { GiGraduateCap } from "react-icons/gi";

import type { Education, UpdatedEducation } from "../../../api/education/types";
import { useAuth } from "../../../context/AuthContext";
import EducationActions from "./EducationActions";

type EducationCardProps = {
    education: Education;
    loading: boolean;
    onUpdate: (education: UpdatedEducation) => void;
    refreshEducations: () => void;
};

function EducationCard({
    education,
    loading,
    onUpdate,
    refreshEducations,
}: EducationCardProps) {
    const { user } = useAuth();

    return (
        <div
            className={`relative w-full min-w-0 h-full rounded-xl border border-highlight bg-light-secondary p-2 transition-[background-color_translate-y] duration-250 hover:-translate-y-0.5 hover:bg-light-highlight ${user ? "py-5 px-2" : ""}`}
        >
            <EducationActions
                education={education}
                loading={loading}
                onUpdate={onUpdate}
                refreshEducations={refreshEducations}
            />

            <div className="flex min-h-10 h-full gap-1">
                <div className="flex items-center justify-center">
                    <div className="mb-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-highlight p-1 text-3xl text-primary">
                        <GiGraduateCap />
                    </div>
                </div>

                <div className="flex basis-full flex-col text-start px-4 items-start justify-center">
                    <h2 className="max-w-full font-bold text-primary text-sm h-fit">
                        {education.title}
                    </h2>

                    {education.provider ? (
                        <h4 className="max-w-full text-primary/90 text-xs font-medium h-fit">
                            {education.provider}
                        </h4>
                    ) : null}

                    {education.duration ? (
                        <p className="text-primary/70 text-xs h-fit">
                            {education.duration}
                        </p>
                    ) : null}

                    {education.certificate?.url ? (
                        <a
                            href={education.certificate.url}
                            target="_blank"
                            rel="noreferrer"
                            className="pt-3 text-xs font-medium text-secondary! transition-colors hover:text-secondary-lighter! basis-full h-fit"
                        >
                            Show certificate
                        </a>
                    ) : null}
                </div>
            </div>
        </div>
    );
}

export default EducationCard;
