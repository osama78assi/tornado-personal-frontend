import { Link } from "react-router-dom";

import { trackHome } from "../api/tracker";
import { useTrucker } from "../context/TrackerContext";
import Summary from "../components/portfolio/Summary";
import Experiences from "../components/experience/Experiences";
import Projects from "../components/project/Projects";
import { useTrackPage } from "../hooks/useTrackPage";

function Home() {
    const { session, source } = useTrucker();

    useTrackPage("home", () => {
        trackHome({ session, source });
    });

    return (
        <div className="flex flex-col gap-6">
            <Summary />

            <div className="rounded-lg px-6 py-3 border border-highlight shadow-lg bg-light-thirdary">
                <div className="mb-6 flex items-center justify-between gap-4 relative after:content-[''] after:absolute after:-bottom-2 after:left-0 after:w-full after:h-1 after:bg-primary after:rounded-full">
                    <h2 className="flex-1 text-3xl font-bold text-primary">
                        Experience
                    </h2>
                </div>

                <Experiences limit={2} initialSortDirection="desc">
                    <Experiences.ExperienceItems />
                </Experiences>

                <Link
                    to="/portfolio/experience"
                    className="mx-auto mt-4 block w-fit rounded-lg border border-highlight bg-light-thirdary px-5 py-2 text-secondary! font-medium shadow-lg transition-colors! duration-500 hover:border-primary! hover:bg-primary! hover:text-white!"
                >
                    Show all experience
                </Link>
            </div>

            <div className="rounded-lg px-6 py-3 border border-highlight shadow-lg bg-light-thirdary">
                <div className="mb-6 flex items-center justify-between gap-4 relative after:content-[''] after:absolute after:-bottom-2 after:left-0 after:w-full after:h-1 after:bg-primary after:rounded-full">
                    <h2 className="flex-1 text-3xl font-bold text-primary">
                        Featured Projects
                    </h2>
                </div>

                <Projects limit={4} isFeatured={1}>
                    <Projects.ProjectItems />
                </Projects>

                <Link
                    to="/portfolio/projects"
                    className="mx-auto mt-4 block w-fit rounded-lg border border-highlight bg-light-thirdary px-5 py-2 text-secondary! font-medium shadow-lg transition-colors! duration-500 hover:border-primary! hover:bg-primary! hover:text-white!"
                >
                    Show all projects
                </Link>
            </div>
        </div>
    );
}

export default Home;
