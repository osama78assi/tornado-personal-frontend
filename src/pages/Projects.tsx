import { useNavigate } from "react-router-dom";
import { Button } from "antd";
import { LuPenLine } from "react-icons/lu";

import { trackProjects } from "../api/tracker";
import { useTrucker } from "../context/TrackerContext";
import Authenticated from "../components/auth/Authenticated";
import ProjectsComponent from "../components/project/Projects";
import { useTrackPage } from "../hooks/useTrackPage";

function Projects() {
    const navigate = useNavigate();
    const { session, source } = useTrucker();

    useTrackPage("projects", () => {
        trackProjects({ session, source });
    });

    return (
        <section className="flex flex-col gap-6 justify-center bg-light-thirdary! p-2 rounded-xl shadow-xl">
            <div className="flex items-center justify-between rounded-xl gap-4 relative after:content-[''] after:absolute after:-bottom-2 after:left-0 after:w-full after:h-1 after:bg-primary after:rounded-full">
                <h2 className="flex-1 text-3xl font-bold text-primary">
                    Projects
                </h2>

                <Authenticated>
                    <Button
                        type="primary"
                        icon={<LuPenLine />}
                        className="bg-primary! hover:bg-primary-lighter! border-none!"
                        onClick={function () {
                            navigate("/portfolio/projects/create");
                        }}
                    >
                        Create
                    </Button>
                </Authenticated>
            </div>

            <ProjectsComponent paginate limit={9}>
                <div className="bg-light-thirdary! p-2 rounded-xl">
                    <ProjectsComponent.FilterPanel />
                    <div className="h-105 overflow-auto">
                        <ProjectsComponent.ProjectItems />
                    </div>
                </div>
            </ProjectsComponent>
        </section>
    );
}

export default Projects;
