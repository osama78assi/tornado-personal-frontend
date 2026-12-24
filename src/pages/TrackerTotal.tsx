import { useCallback, useEffect, useState } from "react";
import { App, Button, ConfigProvider, Input, Pagination, Table } from "antd";
import type { TableProps } from "antd";

import { getVisitsByTotal } from "../api/tracker";
import type { GetVisitsByTotalParams, StatTotal } from "../api/tracker/types";
import { isApiError } from "../api/types";
import InlineError from "../components/util/InlineError";

const PAGE_SIZE = 10;

function TrackerTotal() {
    const { message } = App.useApp();
    const [visits, setVisits] = useState<StatTotal[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // The endpoint returns everything unpaginated — the server state is only
    // the page filter and sort direction, slicing happens on the client
    const [page, setPage] = useState(1);
    const [dir, setDir] = useState<"asc" | "desc">("desc");
    const [pageInput, setPageInput] = useState("");
    const [appliedPage, setAppliedPage] = useState("");

    const fetchVisits = useCallback(
        async function () {
            setLoading(true);
            setError(null);

            const params: GetVisitsByTotalParams = { dir };

            if (appliedPage) params.page = appliedPage;

            try {
                const res = await getVisitsByTotal(params);

                if (isApiError(res)) {
                    console.error("Failed to fetch visits by total:", res);

                    const msg =
                        typeof res.message === "string"
                            ? res.message
                            : "Something went wrong";

                    setError(msg);
                    message.error(msg);
                } else {
                    setVisits(res.data);
                }
            } catch (error) {
                console.error(
                    "Unexpected error while fetching visits by total:",
                    error,
                );

                const msg = "Something went wrong. Please try again.";

                setError(msg);
                message.error(msg);
            } finally {
                setLoading(false);
            }
        },
        [dir, appliedPage, message],
    );

    useEffect(
        function () {
            fetchVisits();
        },
        [fetchVisits],
    );

    function handleApplyPageFilter() {
        // Back to page one — the filtered result set is a different list
        setPage(1);
        setAppliedPage(pageInput.trim());
    }

    const handleTableChange: TableProps<StatTotal>["onChange"] = function (
        _pagination,
        _filters,
        sorter,
    ) {
        const order = Array.isArray(sorter) ? sorter[0]?.order : sorter.order;

        // Clearing the sort falls back to the backend default direction
        setDir(order === "ascend" ? "asc" : "desc");
    };

    const columns: TableProps<StatTotal>["columns"] = [
        {
            title: "Page",
            dataIndex: "page",
            key: "page",
        },
        {
            title: "Total Visits",
            dataIndex: "count",
            key: "count",
            sorter: true,
            sortOrder: dir === "asc" ? "ascend" : "descend",
        },
    ];

    // Client-side pagination over the full response
    const paginatedVisits = visits.slice(
        (page - 1) * PAGE_SIZE,
        page * PAGE_SIZE,
    );

    return (
        <section className="should-overflow-parent flex flex-col gap-6 justify-center w-full">
            <div className="w-full rounded-lg p-6 border border-highlight shadow-lg bg-light-secondary">
                <h2 className="relative text-2xl font-semibold text-primary mb-6 pb-3 after:content-[''] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-primary">
                    Total visits
                </h2>

                <ConfigProvider
                    theme={{
                        components: {
                            Button: {
                                defaultHoverBorderColor: "var(--color-primary)",
                                defaultHoverColor: "var(--color-primary)",
                            },
                            Input: {
                                activeBorderColor: "var(--color-primary)",
                                hoverBorderColor: "var(--color-primary)",
                            },
                        },
                    }}
                >
                    {/* Server-side filter — applied explicitly, not while typing */}
                    <div className="mb-4 flex items-center gap-2">
                        <Input
                            allowClear
                            placeholder="Filter by page, e.g. projects"
                            value={pageInput}
                            disabled={loading}
                            onChange={function (event) {
                                setPageInput(event.target.value);
                            }}
                            onPressEnter={handleApplyPageFilter}
                        />

                        <Button
                            type="primary"
                            disabled={loading}
                            className="bg-primary! hover:bg-primary-lighter!"
                            onClick={handleApplyPageFilter}
                        >
                            Apply
                        </Button>
                    </div>

                    {error ? (
                        <div className="mb-4">
                            <InlineError onReload={fetchVisits}>
                                {error}
                            </InlineError>
                        </div>
                    ) : null}

                    {/* scroll.x gives the table content a fixed min width while antd
                        keeps the horizontal scroll internal, so the table never forces
                        its ancestors wider than their own width */}
                    <Table<StatTotal>
                        rowKey={function (record) {
                            return `visit-total-${record.page}`;
                        }}
                        columns={columns}
                        dataSource={paginatedVisits}
                        loading={loading}
                        pagination={false}
                        scroll={{ x: 500, y: "70dvh" }}
                        onChange={handleTableChange}
                    />

                    <Pagination
                        current={page}
                        pageSize={PAGE_SIZE}
                        total={visits.length}
                        showSizeChanger={false}
                        disabled={loading}
                        className="mt-4 flex justify-end"
                        onChange={setPage}
                    />
                </ConfigProvider>
            </div>
        </section>
    );
}

export default TrackerTotal;
