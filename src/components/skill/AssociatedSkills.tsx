import { useState } from "react";
import { Button, ConfigProvider, Modal } from "antd";
import { LuEye } from "react-icons/lu";

import type { Skill } from "../../api/skill/types";
import SkillCard from "./SkillCard";

type AssociatedSkill = {
    skill: Omit<Skill, "categories"> | Skill;
};

type AssociatedSkillsProps = {
    skills: AssociatedSkill[];
};

function AssociatedSkills({ skills }: AssociatedSkillsProps) {
    const [modalOpen, setModalOpen] = useState(false);

    function openModal() {
        setModalOpen(true);
    }

    function closeModal() {
        setModalOpen(false);
    }

    if (skills.length === 0) return null;

    const visibleSkills = skills.slice(0, 2);

    return (
        <div className="flex flex-col items-start justify-between gap-3">
            <div className="flex min-w-0 flex-1 flex-wrap gap-2">
                {visibleSkills.map(function ({ skill }) {
                    return (
                        <span
                            key={`associated-skill-${skill.id}`}
                            className="rounded-md bg-primary text-white px-3 py-1 text-xs font-semibold"
                        >
                            {skill.title}
                        </span>
                    );
                })}
            </div>

            {skills.length > 2 ? (
                <>
                    <Button
                        type="default"
                        icon={<LuEye />}
                        onClick={openModal}
                        className="w-fit shrink-0 border-primary! transition-colors! duration-500 text-primary! hover:border-primary-lighter! hover:text-light! hover:bg-primary!"
                    >
                        Show all skills
                    </Button>

                    <ConfigProvider
                        modal={{
                            centered: true,
                            className: "overflow-auto! max-h-[90dvh]",
                        }}
                    >
                        <Modal
                            open={modalOpen}
                            title={
                                <h1 className="text-primary text-lg">
                                    Associated skills
                                </h1>
                            }
                            footer={null}
                            width={640}
                            destroyOnHidden
                            onCancel={closeModal}
                        >
                            <div className="grid grid-cols-2 gap-2">
                                {skills.map(function ({ skill }) {
                                    return (
                                        <SkillCard
                                            key={`associated-modal-skill-${skill.id}`}
                                            skill={skill}
                                        />
                                    );
                                })}
                            </div>
                        </Modal>
                    </ConfigProvider>
                </>
            ) : null}
        </div>
    );
}

export default AssociatedSkills;
