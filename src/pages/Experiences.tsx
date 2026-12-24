import { useNavigate } from "react-router-dom";
import { Button } from "antd";
import { LuPenLine } from "react-icons/lu";

import { trackExperiences } from "../api/tracker";
import { useTrucker } from "../context/TrackerContext";
import Authenticated from "../components/auth/Authenticated";
import ExperiencesComponent from "../components/experience/Experiences";
import { useTrackPage } from "../hooks/useTrackPage";

function Experiences() {
    const navigate = useNavigate();
    const { session, source } = useTrucker();

    useTrackPage("experiences", () => {
        trackExperiences({ session, source });
    });

    return (
        <section className="flex flex-col gap-6 justify-center bg-light-thirdary! p-2 rounded-xl shadow-xl">
            <div className="flex items-center justify-between rounded-xl gap-4 relative after:content-[''] after:absolute after:-bottom-2 after:left-0 after:w-full after:h-1 after:bg-primary after:rounded-full">
                <h2 className="flex-1 text-3xl font-bold text-primary">
                    Experience
                </h2>

                <Authenticated>
                    <Button
                        type="primary"
                        icon={<LuPenLine />}
                        className="bg-primary! hover:bg-primary-lighter! border-none!"
                        onClick={function () {
                            navigate("/portfolio/experience/create");
                        }}
                    >
                        Create
                    </Button>
                </Authenticated>
            </div>

            <ExperiencesComponent initialSortDirection={"desc"}>
                <ExperiencesComponent.ExperiencePanel />
                <div className="h-105 overflow-auto">
                    <ExperiencesComponent.ExperienceItems />
                    {/* <div className="overflow-auto pr-2"></div> */}
                </div>
            </ExperiencesComponent>
        </section>
    );
}

export default Experiences;
