import { LuCalendar, LuWrench } from "react-icons/lu";

import type { Project } from "../../api/project/types";
import ProjectActions from "./ProjectActions";
import Authenticated from "../auth/Authenticated";

type ProjectViewHeaderProps = {
    project: Project;
    onDelete: (id: string) => void;
    onUpdate: (project: Project) => void;
};

function ProjectViewHeader({ project, onDelete, onUpdate }: ProjectViewHeaderProps) {
    return (
        <div className="relative">
            <Authenticated>
                <ProjectActions
                    project={project}
                    onDelete={onDelete}
                    onUpdate={onUpdate}
                />
            </Authenticated>

            {/* Category badges */}
            {project.categories.length > 0 ? (
                <div className="flex flex-wrap gap-2 mb-4">
                    {project.categories.map(function ({ category }) {
                        return (
                            <span
                                key={`view-header-category-${category.id}`}
                                className="inline-flex items-center rounded-full bg-primary/10 border border-primary/20 px-3 py-1 text-sm font-semibold text-primary"
                            >
                                {category.title}
                            </span>
                        );
                    })}
                </div>
            ) : null}

            {/* Title */}
            <h1 className="text-3xl font-bold text-primary mb-3">
                {project.title}
            </h1>

            {/* Completion date or in-development */}
            <div className="flex items-center gap-1.5 text-sm text-primary/70 mb-4">
                {project.completionDate ? (
                    <>
                        <LuCalendar className="shrink-0" />
                        <span>
                            Completed{" "}
                            {new Date(project.completionDate).toLocaleDateString(
                                undefined,
                                { year: "numeric", month: "long" },
                            )}
                        </span>
                    </>
                ) : (
                    <>
                        <LuWrench className="shrink-0" />
                        <span className="italic">Still under development</span>
                    </>
                )}
            </div>

            {/* Summary */}
            {project.summary ? (
                <p className="text-primary/80 leading-relaxed mb-4">
                    {project.summary}
                </p>
            ) : null}

        </div>
    );
}

export default ProjectViewHeader;
