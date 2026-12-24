import { useState } from "react";
import { Button, Col, Row } from "antd";
import Markdown from "react-markdown";

import markdownComponents from "../../util/markdownComponents";

type MarkdownEditorMode = "editor" | "preview" | "both";

type MarkdownEditorClasses = {
    editor?: string;
    preview?: string;
};

type MarkdownEditorProps = {
    value: string;
    onChange: (value: string) => void;
    defaultMode?: MarkdownEditorMode;
    classes?: MarkdownEditorClasses;
    placeholder?: string;
};

function MarkdownEditor({
    value,
    onChange,
    defaultMode = "both",
    classes = {},
    placeholder = "Write markdown here...",
}: MarkdownEditorProps) {
    const [mode, setMode] = useState<MarkdownEditorMode>(defaultMode);

    const showEditor = mode === "editor" || mode === "both";
    const showPreview = mode === "preview" || mode === "both";

    return (
        <div className="flex flex-col gap-2">
            {/* Mode toggle header */}
            <div className="flex items-center gap-1 border-b border-highlight pb-2">
                <Button
                    size="small"
                    type={mode === "editor" ? "primary" : "default"}
                    className={
                        mode === "editor"
                            ? "bg-primary! hover:bg-primary-lighter!"
                            : "border-highlight! text-primary! hover:border-primary! hover:text-primary!"
                    }
                    onClick={function () {
                        setMode("editor");
                    }}
                >
                    Editor
                </Button>

                <Button
                    size="small"
                    type={mode === "both" ? "primary" : "default"}
                    className={
                        mode === "both"
                            ? "bg-primary! hover:bg-primary-lighter!"
                            : "border-highlight! text-primary! hover:border-primary! hover:text-primary!"
                    }
                    onClick={function () {
                        setMode("both");
                    }}
                >
                    Both
                </Button>

                <Button
                    size="small"
                    type={mode === "preview" ? "primary" : "default"}
                    className={
                        mode === "preview"
                            ? "bg-primary! hover:bg-primary-lighter!"
                            : "border-highlight! text-primary! hover:border-primary! hover:text-primary!"
                    }
                    onClick={function () {
                        setMode("preview");
                    }}
                >
                    Preview
                </Button>
            </div>

            {/* Editor and/or preview panes */}
            <Row gutter={mode === "both" ? 12 : 0}>
                {showEditor ? (
                    <Col xs={24} md={mode === "both" ? 12 : 24}>
                        <textarea
                            value={value}
                            placeholder={placeholder}
                            onChange={function (e) {
                                onChange(e.target.value);
                            }}
                            className={`w-full h-full min-h-40 resize-none rounded-lg border border-highlight bg-light-secondary p-3 text-primary text-sm font-mono focus:border-primary focus:outline-none transition-colors ${classes.editor ?? ""}`}
                        />
                    </Col>
                ) : null}

                {showPreview ? (
                    <Col xs={24} md={mode === "both" ? 12 : 24}>
                        <div
                            className={`min-h-40 rounded-lg border border-highlight bg-light-secondary p-3 overflow-y-auto ${classes.preview ?? ""}`}
                        >
                            {value ? (
                                <Markdown components={markdownComponents}>
                                    {value}
                                </Markdown>
                            ) : (
                                <p className="text-primary/40 text-sm italic">
                                    Nothing to preview yet.
                                </p>
                            )}
                        </div>
                    </Col>
                ) : null}
            </Row>
        </div>
    );
}

export default MarkdownEditor;
