import { useState } from "react";

import EducationCreateButton from "./EducationCreateButton";
import EducationItems from "./EducationItems";

function Educations() {
    const [creationRefreshKey, setCreationRefreshKey] = useState(0);

    function refreshEducations() {
        setCreationRefreshKey((currentKey) => currentKey + 1);
    }

    return (
        <div className="rounded-lg px-6 py-3 border border-highlight shadow-lg bg-light-thirdary">
            <div className="mb-6 flex items-center justify-between gap-4 relative after:content-[''] after:absolute after:-bottom-2 after:left-0 after:w-full after:h-1 after:bg-primary after:rounded-full">
                <h2 className="flex-1 text-3xl font-bold text-primary">
                    Education
                </h2>

                <EducationCreateButton onCreated={refreshEducations} />
            </div>

            <EducationItems refreshKey={creationRefreshKey} />
        </div>
    );
}

export default Educations;
