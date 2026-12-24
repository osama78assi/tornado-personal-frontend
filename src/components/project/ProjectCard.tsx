import { useState } from "react";
import { Link } from "react-router-dom";
import { LuCalendar, LuImage, LuWrench } from "react-icons/lu";

import type { Project } from "../../api/project/types";
import ProjectActions from "./ProjectActions";
import AssociatedSkills from "../skill/AssociatedSkills";
import Authenticated from "../auth/Authenticated";

type ProjectCardProps = {
    project: Project;
    onDelete: (id: string) => void;
    onUpdate: (project: Project) => void;
};

function ProjectCard({ project, onDelete, onUpdate }: ProjectCardProps) {
    const [imgLoaded, setImgLoaded] = useState(false);
    const [imgError, setImgError] = useState(false);

    const showPlaceholder = !project.coverPicUrl || imgError;

    return (
        <div className="relative w-full flex flex-col rounded-xl border border-highlight bg-light-secondary overflow-hidden transition-colors duration-100 hover:bg-light-highlight">
            <Authenticated>
                <ProjectActions
                    project={project}
                    onDelete={onDelete}
                    onUpdate={onUpdate}
                />
            </Authenticated>

            {/* Cover pic area */}
            <div className="relative w-full aspect-video bg-secondary-lighter/20 overflow-hidden">
                {project.coverPicUrl && !imgError ? (
                    <>
                        {/* Pulse skeleton shown while the image is loading */}
                        {!imgLoaded ? (
                            <div className="absolute inset-0 animate-pulse-soft bg-light-highlight" />
                        ) : null}

                        <img
                            src={project.coverPicUrl}
                            alt={project.title}
                            className={`w-full h-full object-cover transition-opacity duration-300 ${imgLoaded ? "opacity-100" : "opacity-0"}`}
                            onLoad={function () {
                                setImgLoaded(true);
                            }}
                            onError={function () {
                                setImgError(true);
                            }}
                        />
                    </>
                ) : null}

                {/* Placeholder shown when there is no cover pic or the image failed */}
                {showPlaceholder ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                        <LuImage className="text-primary/20 w-12 h-12" />
                    </div>
                ) : null}
            </div>

            {/* Card content */}
            <div className="p-5 grow! flex flex-col">
                {/* Category badges */}
                {project.categories.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 mb-3">
                        {project.categories.map(function ({ category }) {
                            return (
                                <span
                                    key={`project-card-category-${category.id}`}
                                    className="inline-flex items-center rounded-full bg-primary/10 border border-primary/20 px-2.5 py-0.5 text-xs font-semibold text-primary"
                                >
                                    {category.title}
                                </span>
                            );
                        })}
                    </div>
                ) : null}

                {/* Title */}
                <h2 className="text-lg font-bold text-primary mb-2 leading-snug">
                    {project.title}
                </h2>

                {/* Completion date or in-development badge */}
                <div className="flex items-center gap-1.5 text-sm text-primary/70 mb-3">
                    {project.completionDate ? (
                        <>
                            <LuCalendar className="shrink-0" />
                            <span>
                                {new Date(
                                    project.completionDate,
                                ).toLocaleDateString(undefined, {
                                    year: "numeric",
                                    month: "short",
                                })}
                            </span>
                        </>
                    ) : (
                        <>
                            <LuWrench className="shrink-0" />
                            <span className="italic">
                                Still under development
                            </span>
                        </>
                    )}
                </div>

                {/* Summary */}
                {project.summary ? (
                    <p className="text-sm text-primary/80 leading-relaxed mb-4 line-clamp-3">
                        {project.summary}
                    </p>
                ) : null}

                {/* Skill tags */}
                {project.skills.length > 0 ? (
                    <div className="mb-4">
                        <AssociatedSkills skills={project.skills} />
                    </div>
                ) : null}

                <Link
                    to={`/portfolio/projects/${project.id}`}
                    className="inline-block w-full text-center mt-auto rounded-lg border border-highlight bg-light-secondary px-5 py-2 text-sm text-secondary! font-medium shadow-sm transition-colors! duration-500 hover:border-primary! hover:bg-primary! hover:text-white!"
                >
                    Read more
                </Link>
            </div>
        </div>
    );
}

export default ProjectCard;
