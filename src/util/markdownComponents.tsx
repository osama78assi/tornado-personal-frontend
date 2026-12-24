import type { Components } from "react-markdown";

/*
 * Shared Markdown component overrides for consistent theme-aware rendering.
 * Import this in MarkdownEditor (preview mode) and ExperienceViewBody.
 */
const markdownComponents: Components = {
    h1: function ({ node, ...props }) {
        return (
            <h1
                className="text-2xl font-semibold text-primary mt-6 mb-3"
                {...props}
            />
        );
    },
    h2: function ({ node, ...props }) {
        return (
            <h2
                className="text-xl font-semibold text-primary mt-5 mb-2"
                {...props}
            />
        );
    },
    h3: function ({ node, ...props }) {
        return (
            <h3
                className="text-lg font-semibold text-primary mt-4 mb-2"
                {...props}
            />
        );
    },
    p: function ({ node, ...props }) {
        return (
            <p
                className="text-primary/90 leading-relaxed mb-3"
                {...props}
            />
        );
    },
    ul: function ({ node, ...props }) {
        return (
            <ul
                className="list-disc list-inside text-primary/90 mb-3 space-y-1 pl-2"
                {...props}
            />
        );
    },
    ol: function ({ node, ...props }) {
        return (
            <ol
                className="list-decimal list-inside text-primary/90 mb-3 space-y-1 pl-2"
                {...props}
            />
        );
    },
    li: function ({ node, ...props }) {
        return (
            <li
                className="text-primary/90 leading-relaxed"
                {...props}
            />
        );
    },
    a: function ({ node, ...props }) {
        return (
            <a
                className="text-secondary! underline underline-offset-2 hover:text-secondary-lighter! transition-colors"
                target="_blank"
                rel="noreferrer"
                {...props}
            />
        );
    },
    strong: function ({ node, ...props }) {
        return (
            <strong
                className="font-semibold text-primary"
                {...props}
            />
        );
    },
    em: function ({ node, ...props }) {
        return (
            <em
                className="italic text-primary/90"
                {...props}
            />
        );
    },
    blockquote: function ({ node, ...props }) {
        return (
            <blockquote
                className="border-l-4 border-highlight pl-4 text-primary/70 italic my-3"
                {...props}
            />
        );
    },
    code: function ({ node, ...props }) {
        return (
            <code
                className="bg-highlight text-primary rounded-sm px-0.5 py-0.5 font-mono"
                {...props}
            />
        );
    },
    pre: function ({ node, ...props }) {
        return (
            <pre
                className="bg-primary-lighteset text-light rounded-lg p-4 overflow-x-auto text-sm font-mono my-3"
                {...props}
            />
        );
    },
    hr: function ({ node, ...props }) {
        return (
            <hr
                className="border-highlight my-4"
                {...props}
            />
        );
    },
};

export default markdownComponents;
