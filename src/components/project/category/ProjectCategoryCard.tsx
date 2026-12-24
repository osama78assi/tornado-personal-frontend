import type {
    ProjectCategory,
    UpdatedProjectCategory,
} from "../../../api/project/types";
import Authenticated from "../../auth/Authenticated";

import ProjectCategoryActions from "./ProjectCategoryActions";

type ProjectCategoryCardProps = {
    category: ProjectCategory;
    onUpdate: (category: UpdatedProjectCategory) => void;
    onDelete: (id: string) => void;
};

function ProjectCategoryCard({
    category,
    onUpdate,
    onDelete,
}: ProjectCategoryCardProps) {
    return (
        <div className="relative w-full rounded-xl border border-highlight bg-light-secondary p-4 transition-[transform_background-color] duration-200 hover:-translate-y-1 hover:bg-light-highlight">
            <Authenticated>
                <ProjectCategoryActions
                    category={category}
                    onUpdate={onUpdate}
                    onDelete={onDelete}
                />
            </Authenticated>

            <h3 className="font-semibold text-primary text-sm text-center pr-6">
                {category.title}
            </h3>
        </div>
    );
}

export default ProjectCategoryCard;
