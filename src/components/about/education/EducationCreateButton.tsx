import { useState } from "react";
import { Button, ConfigProvider, Modal } from "antd";
import { LuPenLine } from "react-icons/lu";

import Authenticated from "../../auth/Authenticated";
import EducationForm from "./EducationForm";

type EducationCreateButtonProps = {
    onCreated: () => void;
};

function EducationCreateButton({ onCreated }: EducationCreateButtonProps) {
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
                        <h1 className="text-primary text-lg">
                            Create education
                        </h1>
                    }
                    footer={null}
                    width={640}
                    destroyOnHidden
                    onCancel={closeModal}
                >
                    <EducationForm
                        closeModal={closeModal}
                        onCreate={handleCreate}
                    />
                </Modal>
            </ConfigProvider>
        </Authenticated>
    );
}

export default EducationCreateButton;
