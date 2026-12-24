import type { Skill, UpdatedSkill } from "../../api/skill/types";
import { useAuth } from "../../context/AuthContext";
import DynamicIcon from "../util/DynamicIcon";
import SkillActions from "./SkillActions";

type SkillCardProps = {
    skill: Omit<Skill, "categories"> | Skill;
    onUpdate?: (skill: UpdatedSkill) => void;
};

function SkillCard({ skill, onUpdate }: SkillCardProps) {
    const { user } = useAuth();

    return (
        <div
            className={`relative w-full min-w-0 rounded-xl border border-highlight bg-light-secondary p-2 transition-[transform_backgroun-color] duration-75 hover:-translate-y-1 hover:bg-light-highlight ${user && onUpdate ? "py-5 px-2" : ""}`}
        >
            {onUpdate ? (
                <SkillActions skill={skill} onUpdate={onUpdate} />
            ) : null}

            <div className="flex min-w-0 h-full items-center justify-between gap-3">
                <div className="w-7 h-7 p-1 rounded-sm flex items-center justify-center text-3xl shrink-0 bg-highlight text-primary">
                    <DynamicIcon icon={skill.icon} />
                </div>

                <h3 className="flex-1 font-semibold text-primary text-sm text-center max-w-full">
                    {skill.title}
                </h3>
            </div>
        </div>
    );
}

export default SkillCard;
