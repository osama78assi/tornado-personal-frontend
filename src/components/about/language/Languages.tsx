import { useState } from "react";

import LanguageCreateButton from "./LanguageCreateButton";
import LanguageItems from "./LanguageItems";

function Languages() {
    const [creationRefreshKey, setCreationRefreshKey] = useState(0);

    function refreshLanguages() {
        setCreationRefreshKey((currentKey) => currentKey + 1);
    }

    return (
        <div className="rounded-lg px-6 py-3 border border-highlight shadow-lg bg-light-thirdary">
            <div
                className={`mb-6 flex items-center justify-between gap-4 relative after:content-[''] after:absolute after:-bottom-2 after:left-0 after:w-full after:h-1 after:bg-primary after:rounded-full`}
            >
                <h2 className="flex-1 relative z-2 text-3xl font-bold text-primary">
                    Languages
                </h2>

                <LanguageCreateButton onCreated={refreshLanguages} />
            </div>

            <LanguageItems refreshKey={creationRefreshKey} />
        </div>
    );
}

export default Languages;
