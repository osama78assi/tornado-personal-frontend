import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { App } from "antd";

import { getProject } from "../api/project";
import { trackProject } from "../api/tracker";
import { useTrucker } from "../context/TrackerContext";
import type { Project } from "../api/project/types";
import { isApiError } from "../api/types";
import ProjectViewHeader from "../components/project/ProjectViewHeader";
import ProjectViewBody from "../components/project/ProjectViewBody";
import InlineError from "../components/util/InlineError";
import DetailViewLoading from "../components/util/DetailViewLoading";
import BackBtn from "../components/util/BackBtn";
import { useTrackPage } from "../hooks/useTrackPage";

function ProjectView() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { message } = App.useApp();

    const { session, source } = useTrucker();

    useTrackPage(`project-${id}`, () => {
        trackProject({ id: id!, session, source });
    });

    const [project, setProject] = useState<Project | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchProject = useCallback(async () => {
        try {
            setError(null);
            setLoading(true);

            const res = await getProject(id!);

            if (isApiError(res)) {
                console.error("Failed to fetch project:", res);

                const msg =
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong";

                setError(msg);
                message.error(msg);
            } else {
                setProject(res.data);
            }
        } catch (err) {
            console.error("Unexpected error while fetching project:", err);

            const msg = "Something went wrong. Please try again.";

            setError(msg);
            message.error(msg);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(
        function () {
            if (!id) return;

            fetchProject();
        },
        [id, message, fetchProject],
    );

    function handleUpdate() {
        fetchProject();
    }

    function handleDelete() {
        navigate(-1);
    }

    return (
        <div className="flex flex-col gap-6">
            <BackBtn />

            {error ? (
                <InlineError onReload={fetchProject}>{error}</InlineError>
            ) : null}

            {loading ? <DetailViewLoading showMedia /> : null}

            {!loading && project ? (
                <div className="rounded-xl border border-highlight bg-light-secondary p-6 shadow-lg">
                    <ProjectViewHeader
                        project={project}
                        onDelete={handleDelete}
                        onUpdate={handleUpdate}
                    />

                    <hr className="border-highlight my-6" />

                    <ProjectViewBody project={project} />
                </div>
            ) : null}

            {!loading && !project && !error ? (
                <div className="text-primary/70">Project not found.</div>
            ) : null}
        </div>
    );
}

export default ProjectView;
