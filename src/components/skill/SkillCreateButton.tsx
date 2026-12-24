import { useState } from "react";
import { Button, ConfigProvider, Modal } from "antd";
import { LuPenLine } from "react-icons/lu";

import Authenticated from "../auth/Authenticated";
import SkillForm from "./SkillForm";

type SkillCreateButtonProps = {
    onCreated: () => void;
};

function SkillCreateButton({ onCreated }: SkillCreateButtonProps) {
    const [open, setOpen] = useState(false);

    function openModal() {
        setOpen(true);
    }

    function closeModal() {
        setOpen(false);
    }

    function handleCreate() {
        onCreated();
    }

    return (
        <Authenticated>
            <Button
                type="primary"
                icon={<LuPenLine />}
                onClick={openModal}
                className="bg-primary! hover:bg-primary-lighter! border-none!"
            >
                Create
            </Button>
            
            <ConfigProvider
                modal={{
                    centered: true,
                    className: "overflow-auto! max-h-[90dvh]",
                }}
            >
                <Modal
                    open={open}
                    title={
                        <h1 className="text-primary text-lg">Create skill</h1>
                    }
                    footer={null}
                    width={640}
                    destroyOnHidden
                    onCancel={closeModal}
                >
                    <SkillForm
                        closeModal={closeModal}
                        onCreate={handleCreate}
                    />
                </Modal>
            </ConfigProvider>
        </Authenticated>
    );
}

export default SkillCreateButton;
