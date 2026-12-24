import type {
    SkillCategory,
    UpdatedSkillCategory,
} from "../../../api/skill/types";
import Authenticated from "../../auth/Authenticated";

import SkillCategoryActions from "./SkillCategoryActions";

type SkillCategoryCardProps = {
    category: SkillCategory;
    onUpdate: (category: UpdatedSkillCategory) => void;
    onDelete: (id: string) => void;
};

function SkillCategoryCard({
    category,
    onUpdate,
    onDelete,
}: SkillCategoryCardProps) {
    return (
        <div className="relative w-full rounded-xl border border-highlight bg-light-secondary p-4 transition-[transform_background-color] duration-200 hover:-translate-y-1 hover:bg-light-highlight">
            <Authenticated>
                <SkillCategoryActions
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

export default SkillCategoryCard;
