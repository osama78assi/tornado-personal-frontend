import { useState } from "react";
import Markdown from "react-markdown";

import type { Project } from "../../api/project/types";
import markdownComponents from "../../util/markdownComponents";
import AssociatedSkills from "../skill/AssociatedSkills";

type ProjectViewBodyProps = {
    project: Project;
};

function ProjectViewBody({ project }: ProjectViewBodyProps) {
    // Before playback the poster/video covers the frame for a clean look;
    // once playing it switches to the default fit so nothing gets cropped
    const [videoStarted, setVideoStarted] = useState(false);

    return (
        <div>
            {project.videoUrl ? (
                <>
                    <h1 className="text-2xl font-bold text-primary mb-3">
                        You can see a showcase for the project
                    </h1>

                    <video
                        controls
                        poster={project.thumbnailUrl ?? undefined}
                        className={`w-full rounded-lg border border-highlight bg-black ${
                            videoStarted ? "object-contain" : "object-cover"
                        }`}
                        style={{ maxHeight: "520px", height: "380px" }}
                        onPlay={function () {
                            setVideoStarted(true);
                        }}
                    >
                        <source src={project.videoUrl} />
                        Your browser does not support the video tag.
                    </video>

                    <hr className="border-highlight my-5" />
                </>
            ) : null}

            {project.content ? (
                <Markdown components={markdownComponents}>
                    {project.content}
                </Markdown>
            ) : (
                <p className="text-primary/50 italic text-sm">
                    No overview provided yet.
                </p>
            )}

            {project.skills.length > 0 ? (
                <>
                    <hr className="border-highlight my-5" />

                    <h1 className="text-2xl font-bold text-primary mb-3">
                        Skills Used
                    </h1>

                    <AssociatedSkills skills={project.skills} />
                </>
            ) : null}
        </div>
    );
}

export default ProjectViewBody;
