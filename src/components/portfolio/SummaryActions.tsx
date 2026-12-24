import { useState } from "react";
import { Button, ConfigProvider, Dropdown, Modal } from "antd";
import { LuEllipsisVertical, LuPencil, LuPlus } from "react-icons/lu";
import type { MenuProps } from "antd";

import type { AboutMe } from "../../api/aboutMe/types";
import SummaryForm from "./SummaryForm";

type SummaryActionsProps = {
    aboutMe: AboutMe | null;
    onCreate: (aboutMe: AboutMe) => void;
    onUpdate: (aboutMe: AboutMe) => void;
};

function SummaryActions({ aboutMe, onCreate, onUpdate }: SummaryActionsProps) {
    const [modalOpen, setModalOpen] = useState(false);

    function openModal() {
        setModalOpen(true);
    }

    function closeModal() {
        setModalOpen(false);
    }

    const items: MenuProps["items"] = [
        {
            label: aboutMe ? "Update" : "Create",
            key: aboutMe ? "update-summary" : "create-summary",
            icon: aboutMe ? <LuPencil /> : <LuPlus />,
            onClick: openModal,
            className: "hover:text-primary! rounded-none! p-2!",
        },
    ];

    return (
        <>
            <div className="absolute right-2 top-2 z-20">
                <Dropdown
                    menu={{ items }}
                    placement="bottomRight"
                    trigger={["click"]}
                    styles={{
                        root: { width: "fit-content", minWidth: "fit-content" },
                        menu: { width: "8rem", maxHeight: "12rem" },
                    }}
                >
                    <Button
                        type="text"
                        size="small"
                        icon={<LuEllipsisVertical />}
                        aria-label="Summary actions"
                        className="text-primary! hover:text-primary-lighter!"
                    />
                </Dropdown>
            </div>

            <ConfigProvider
                modal={{
                    centered: true,
                    className: "overflow-auto! max-h-[90dvh]",
                }}
            >
                <Modal
                    open={modalOpen}
                    title={
                        <span className="text-primary text-lg">
                            {aboutMe ? "Update summary" : "Create summary"}
                        </span>
                    }
                    footer={null}
                    width={800}
                    destroyOnHidden
                    onCancel={closeModal}
                >
                    <SummaryForm
                        defaultValues={aboutMe ?? undefined}
                        closeModal={closeModal}
                        onCreate={onCreate}
                        onUpdate={onUpdate}
                    />
                </Modal>
            </ConfigProvider>
        </>
    );
}

export default SummaryActions;
