import { Button, Tooltip } from "antd";
import { LuArrowDownAZ, LuArrowUpAZ, LuArrowUpDown } from "react-icons/lu";

import { useSkillsContext } from "./SkillsContext";

function SkillSort() {
    const { loading, sortDirection, setSortDirection } = useSkillsContext();

    function handleSortClick() {
        if (loading) return;

        if (sortDirection === null) {
            setSortDirection("asc");
        } else if (sortDirection === "asc") {
            setSortDirection("desc");
        } else {
            setSortDirection(null);
        }
    }

    const SortIcon =
        sortDirection === "asc"
            ? LuArrowUpAZ
            : sortDirection === "desc"
              ? LuArrowDownAZ
              : LuArrowUpDown;

    const tooltioContent =
        sortDirection === null
            ? "Sort by title ascending"
            : sortDirection === "asc"
              ? "Sort by title descending"
              : sortDirection === "desc"
                ? "Reset to default sorting"
                : "Sort by title ascending";

    return (
        <Tooltip title={tooltioContent}>
            <Button
                aria-label={tooltioContent}
                icon={<SortIcon />}
                disabled={loading}
                type={sortDirection ? "primary" : "default"}
                className={
                    sortDirection ? "bg-primary! hover:bg-primary-lighter!" : ""
                }
                onClick={handleSortClick}
            />
        </Tooltip>
    );
}

export default SkillSort;
