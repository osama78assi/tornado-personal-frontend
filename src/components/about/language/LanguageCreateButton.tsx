import { useState } from "react";
import { Button, ConfigProvider, Modal } from "antd";
import { LuPenLine } from "react-icons/lu";

import Authenticated from "../../auth/Authenticated";
import LanguageForm from "./LanguageForm";

type LanguageCreateButtonProps = {
    onCreated: () => void;
};

function LanguageCreateButton({ onCreated }: LanguageCreateButtonProps) {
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
                            Create language
                        </h1>
                    }
                    footer={null}
                    width={640}
                    destroyOnHidden
                    onCancel={closeModal}
                >
                    <LanguageForm
                        closeModal={closeModal}
                        onCreate={handleCreate}
                    />
                </Modal>
            </ConfigProvider>
        </Authenticated>
    );
}

export default LanguageCreateButton;
