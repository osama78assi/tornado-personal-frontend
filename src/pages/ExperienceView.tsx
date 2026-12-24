import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { App } from "antd";

import { getExperience } from "../api/experience";
import { trackExperience } from "../api/tracker";
import { useTrucker } from "../context/TrackerContext";
import type { Experience } from "../api/experience/types";
import { isApiError } from "../api/types";
import ExperienceViewHeader from "../components/experience/ExperienceViewHeader";
import ExperienceViewBody from "../components/experience/ExperienceViewBody";
import InlineError from "../components/util/InlineError";
import DetailViewLoading from "../components/util/DetailViewLoading";
import BackBtn from "../components/util/BackBtn";
import { useTrackPage } from "../hooks/useTrackPage";

function ExperienceView() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { message } = App.useApp();

    const { session, source } = useTrucker();

    useTrackPage(`experience-${id}`, () => {
        trackExperience({ id: id!, session, source });
    });

    const [experience, setExperience] = useState<Experience | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchExperience = useCallback(async () => {
        try {
            setError(null);
            setLoading(true);
            const res = await getExperience(id!);

            if (isApiError(res)) {
                console.error("Failed to fetch experience:", res);

                const msg =
                    typeof res.message === "string"
                        ? res.message
                        : "Something went wrong";

                setError(msg);
                message.error(msg);
            } else {
                setExperience(res.data);
            }
        } catch (err) {
            console.error("Unexpected error while fetching experience:", err);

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

            fetchExperience();
        },
        [id, message, fetchExperience],
    );

    // Each form returns a different response shape, so refetch the full
    // experience instead of merging partial data into the state
    function handleUpdate() {
        fetchExperience();
    }

    // The experience no longer exists after deletion, so leave the view page
    function handleDelete() {
        navigate(-1);
    }

    return (
        <div className="flex flex-col gap-6">
            <BackBtn />

            {error ? (
                <InlineError onReload={fetchExperience}>{error}</InlineError>
            ) : null}

            {loading ? <DetailViewLoading /> : null}

            {!loading && experience ? (
                <div className="rounded-xl border border-highlight bg-light-secondary p-6 shadow-lg">
                    <ExperienceViewHeader
                        experience={experience}
                        onDelete={handleDelete}
                        onUpdate={handleUpdate}
                    />

                    <hr className="border-highlight my-6" />

                    <ExperienceViewBody experience={experience} />
                </div>
            ) : null}

            {!loading && !experience && !error ? (
                <div className="text-primary/70">Experience not found.</div>
            ) : null}
        </div>
    );
}

export default ExperienceView;
