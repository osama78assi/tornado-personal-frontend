import { useState } from "react";
import { App, Button, ConfigProvider, Dropdown, Modal } from "antd";
import { LuEllipsisVertical, LuPencil, LuPlus, LuTrash2 } from "react-icons/lu";
import type { MenuProps } from "antd";
import Markdown from "react-markdown";

import {
    createHighlights,
    deleteHighlight,
    updateHighlight,
} from "../../api/experience";
import type { Experience, Highlight } from "../../api/experience/types";
import { isApiError } from "../../api/types";
import Authenticated from "../auth/Authenticated";
import MarkdownEditor from "../util/MarkdownEditor";

type HighlightItemsProps = {
    experience: Experience;
    // When true fetches fresh highlights and shows authenticated edit/delete/add actions
    editable?: boolean;
    onUpdate?: (highlight: Highlight) => void;
    onDelete?: (highlight: Highlight) => void;
    onAdd?: (highlight: Highlight[]) => void;
};

function HighlightItems({
    experience,
    onUpdate,
    onDelete,
    onAdd,
    editable = false,
}: HighlightItemsProps) {
    const { message, modal } = App.useApp();
    const [highlights, setHighlights] = useState<Highlight[]>(
        experience.highlights,
    );
    // Which highlight is currently being edited (null = none)
    const [editingHighlight, setEditingHighlight] = useState<Highlight | null>(
        null,
    );
    const [editContent, setEditContent] = useState("");
    const [editSubmitting, setEditSubmitting] = useState(false);

    // Add modal state
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [newContent, setNewContent] = useState("");
    const [addSubmitting, setAddSubmitting] = useState(false);

    function openEditModal(highlight: Highlight) {
        setEditingHighlight(highlight);
        setEditContent(highlight.content);
    }

    function closeEditModal() {
        setEditingHighlight(null);
        setEditContent("");
    }

    async function handleSave() {
        if (!editingHighlight) return;

        const trimmed = editContent.trim();

        if (!trimmed) {
            message.error("Highlight content cannot be empty.");

            return;
        }

        if (trimmed === editingHighlight.content.trim()) {
            closeEditModal();

            return;
        }

        setEditSubmitting(true);

        try {
            const res = await updateHighlight(
                editingHighlight.experienceId,
                editingHighlight.id,
                trimmed,
            );

            if (isApiError(res)) {
                console.error("Failed to update highlight:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success(res.message);

                // Update the state and pass it to the listener in case passed.
                setHighlights((prev) =>
                    prev.map((h) => (h.id === res.data.id ? res.data : h)),
                );
                onUpdate?.(res.data);

                closeEditModal();
            }
        } catch (err) {
            console.error("Unexpected error while updating highlight:", err);

            message.error("Something went wrong. Please try again.");
        } finally {
            setEditSubmitting(false);
        }
    }

    function handleDelete(highlight: Highlight) {
        modal.confirm({
            title: "Delete highlight?",
            content: "Are you sure you want to delete this highlight?",
            okText: "Delete",
            cancelText: "Cancel",
            okButtonProps: { danger: true },
            onOk: async function () {
                try {
                    const res = await deleteHighlight(
                        highlight.experienceId,
                        highlight.id,
                    );

                    if (isApiError(res)) {
                        console.error("Failed to delete highlight:", res);

                        message.error(
                            typeof res.message === "string"
                                ? res.message
                                : "Something went wrong",
                        );
                    } else {
                        message.success(res.message);

                        // Filter locally — no refetch needed
                        setHighlights((prev) =>
                            prev.filter((h) => h.id !== highlight.id),
                        );

                        onDelete?.(highlight);
                    }
                } catch (err) {
                    console.error(
                        "Unexpected error while deleting highlight:",
                        err,
                    );

                    message.error("Something went wrong. Please try again.");
                }
            },
        });
    }

    function openAddModal() {
        setNewContent("");
        setAddModalOpen(true);
    }

    function closeAddModal() {
        setAddModalOpen(false);
    }

    async function handleAdd() {
        const trimmed = newContent.trim();

        if (!trimmed) {
            message.error("Highlight content cannot be empty.");

            return;
        }

        setAddSubmitting(true);

        try {
            const res = await createHighlights(experience.id, [trimmed]);

            if (isApiError(res)) {
                console.error("Failed to create highlight:", res);

                message.error(
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong",
                );
            } else {
                message.success("Highlight added.");

                // The API returns the full updated list; append only the new ones
                const incoming = res.data.filter(
                    (h) => !highlights.some((existing) => existing.id === h.id),
                );

                setHighlights((prev) => [...prev, ...incoming]);
                onAdd?.(res.data);
                closeAddModal();
            }
        } catch (err) {
            console.error("Unexpected error while adding highlight:", err);

            message.error("Something went wrong. Please try again.");
        } finally {
            setAddSubmitting(false);
        }
    }

    if (highlights.length === 0 && !editable) return null;

    const submitting = editSubmitting || addSubmitting;

    return (
        <div className="relative flex flex-col gap-2">
            {highlights.length === 0 ? (
                <p className="text-sm text-primary/60 italic">
                    No highlights yet.
                </p>
            ) : null}

            {submitting ? (
                // Keep content visible while blocking interaction during save/add
                <div
                    className="absolute inset-0 z-10 flex cursor-not-allowed touch-none items-center justify-center bg-light-secondary/60"
                    onWheel={function (event) {
                        event.preventDefault();
                        event.stopPropagation();
                    }}
                    onTouchMove={function (event) {
                        event.preventDefault();
                        event.stopPropagation();
                    }}
                >
                    <div className="h-5 w-5 animate-spin rounded-full border-2 border-highlight border-t-primary" />
                </div>
            ) : null}

            <div className="flex flex-col gap-3">
                {highlights.map(function (highlight) {
                    const items: MenuProps["items"] = [
                        {
                            label: "Update",
                            key: "update-highlight",
                            icon: <LuPencil />,
                            onClick: function () {
                                openEditModal(highlight);
                            },
                            className:
                                "border-b! border-highlight! hover:text-primary! rounded-none! p-2!",
                        },
                        {
                            label: "Delete",
                            key: "delete-highlight",
                            icon: <LuTrash2 />,
                            danger: true,
                            onClick: function () {
                                handleDelete(highlight);
                            },
                            className:
                                "hover:bg-[#ff4d4f]! hover:text-white! rounded-none! p-2!",
                        },
                    ];

                    return (
                        <div
                            key={`highlight-${highlight.id}`}
                            className="flex items-start justify-between gap-2"
                        >
                            <div className="flex items-start gap-2 flex-1 text-sm text-primary/85">
                                <span className="mt-0.5 shrink-0">•</span>
                                <Markdown
                                    components={{
                                        p: function ({ node, ...props }) {
                                            return <span {...props} />;
                                        },
                                    }}
                                >
                                    {highlight.content}
                                </Markdown>
                            </div>

                            {/* Action button — only in editable mode and only for authenticated users.
                                The edit modal stays outside Authenticated so it closes cleanly. */}
                            {editable ? (
                                <Authenticated>
                                    <Dropdown
                                        menu={{ items }}
                                        placement="bottomRight"
                                        trigger={["click"]}
                                    >
                                        <Button
                                            type="text"
                                            size="small"
                                            icon={<LuEllipsisVertical />}
                                            aria-label="Highlight actions"
                                            className="text-primary! hover:text-primary-lighter! shrink-0"
                                        />
                                    </Dropdown>
                                </Authenticated>
                            ) : null}
                        </div>
                    );
                })}
            </div>

            {/* Edit modal — lives outside the map so one instance handles all highlights */}
            <ConfigProvider
                modal={{
                    centered: true,
                    className: "overflow-auto! max-h-[90dvh]",
                }}
            >
                <Modal
                    open={editingHighlight !== null}
                    title={
                        <span className="text-primary text-lg">
                            Update highlight
                        </span>
                    }
                    footer={null}
                    width={700}
                    destroyOnHidden
                    onCancel={closeEditModal}
                >
                    <div className="flex flex-col gap-4 pt-2">
                        <MarkdownEditor
                            value={editContent}
                            onChange={setEditContent}
                            defaultMode="both"
                            classes={{
                                editor: "min-h-32! max-h-[80dvh]!",
                                preview: "min-h-32! max-h-[60dvh]!",
                            }}
                            placeholder="Write your highlight here..."
                        />

                        <div className="flex justify-end gap-2">
                            <Button
                                onClick={closeEditModal}
                                disabled={editSubmitting}
                            >
                                Discard
                            </Button>

                            <Button
                                type="primary"
                                loading={editSubmitting}
                                className="bg-primary! hover:bg-primary-lighter!"
                                onClick={handleSave}
                            >
                                Save
                            </Button>
                        </div>
                    </div>
                </Modal>
            </ConfigProvider>

            {/* Add button and modal — only in editable mode, only for authenticated users */}
            {editable ? (
                <Authenticated>
                    <Button
                        type="dashed"
                        icon={<LuPlus />}
                        className="mt-1 w-fit border-highlight! text-primary! hover:border-primary! hover:text-primary!"
                        onClick={openAddModal}
                    >
                        Add highlight
                    </Button>

                    <ConfigProvider
                        modal={{
                            centered: true,
                            className:
                                "overflow-auto! max-h-[90dvh] overflow-auto",
                        }}
                    >
                        <Modal
                            open={addModalOpen}
                            title={
                                <span className="text-primary text-lg">
                                    Add highlight
                                </span>
                            }
                            footer={null}
                            width={700}
                            destroyOnHidden
                            onCancel={closeAddModal}
                        >
                            <div className="flex flex-col gap-4 pt-2">
                                <MarkdownEditor
                                    value={newContent}
                                    onChange={setNewContent}
                                    defaultMode="both"
                                    classes={{
                                        editor: "min-h-32",
                                        preview: "min-h-32",
                                    }}
                                    placeholder="Write your highlight here..."
                                />

                                <div className="flex justify-end gap-2">
                                    <Button
                                        onClick={closeAddModal}
                                        disabled={addSubmitting}
                                    >
                                        Discard
                                    </Button>

                                    <Button
                                        type="primary"
                                        loading={addSubmitting}
                                        className="bg-primary! hover:bg-primary-lighter!"
                                        onClick={handleAdd}
                                    >
                                        Add
                                    </Button>
                                </div>
                            </div>
                        </Modal>
                    </ConfigProvider>
                </Authenticated>
            ) : null}
        </div>
    );
}

export default HighlightItems;
