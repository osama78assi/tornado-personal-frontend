import Markdown from "react-markdown";

import type { Experience } from "../../api/experience/types";
import markdownComponents from "../../util/markdownComponents";
import HighlightItems from "./HighlightItems";
import AssociatedSkills from "../skill/AssociatedSkills";

type ExperienceViewBodyProps = {
    experience: Experience;
};

function ExperienceViewBody({ experience }: ExperienceViewBodyProps) {
    return (
        <div>
            {experience.highlights.length > 0 ? (
                <>
                    <h1 className="text-2xl font-bold text-primary mb-3">
                        Highlights
                    </h1>

                    <HighlightItems experience={experience} />

                    <hr className="border-highlight my-5" />
                </>
            ) : null}

            <h1 className="text-2xl font-bold text-primary mb-3">
                Experience Overview
            </h1>

            {experience.content ? (
                <Markdown components={markdownComponents}>
                    {experience.content}
                </Markdown>
            ) : (
                <p className="text-primary/50 italic text-sm">
                    No overview provided yet.
                </p>
            )}

            {experience.skills.length > 0 ? (
                <>
                    <hr className="border-highlight my-5" />

                    <h1 className="text-2xl font-bold text-primary mb-3">
                        Skills Used
                    </h1>

                    <AssociatedSkills skills={experience.skills} />
                </>
            ) : null}
        </div>
    );
}

export default ExperienceViewBody;
