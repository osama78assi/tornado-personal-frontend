import { useState } from "react";
import { Input } from "antd";

import { useSkillsContext } from "./SkillsContext";

function SkillSearch() {
    const { loading, searchTitle, setSearchTitle } = useSkillsContext();
    const [searchInput, setSearchInput] = useState(searchTitle);

    function handleSearch(value: string) {
        if (loading) return;

        const nextSearchTitle = value.trim();

        if (nextSearchTitle !== searchTitle) setSearchTitle(nextSearchTitle);
    }

    return (
        <Input.Search
            allowClear
            placeholder="Search skills"
            value={searchInput}
            disabled={loading}
            onSearch={handleSearch}
            onChange={function (event) {
                setSearchInput(event.target.value);
            }}
        />
    );
}

export default SkillSearch;
