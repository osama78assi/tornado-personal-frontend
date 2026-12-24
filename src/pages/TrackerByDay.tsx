import { useCallback, useEffect, useState } from "react";
import {
    App,
    Button,
    ConfigProvider,
    DatePicker,
    Input,
    Pagination,
    Table,
} from "antd";
import type { TableProps } from "antd";
import type { Dayjs } from "dayjs";

import { getVisitsByDay } from "../api/tracker";
import type { GetVisitsByDayParams, StatbyDay } from "../api/tracker/types";
import { isApiError } from "../api/types";
import InlineError from "../components/util/InlineError";

const PAGE_SIZE = 10;

function distinctFilterOptions(values: (string | number)[]) {
    return [...new Set(values)].map(function (value) {
        return { text: String(value), value };
    });
}

function TrackerByDay() {
    const { message } = App.useApp();
    const [visits, setVisits] = useState<StatbyDay[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Server-side state — every change here refetches
    const [page, setPage] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [dir, setDir] = useState<"asc" | "desc">("desc");
    const [pageInput, setPageInput] = useState("");
    const [appliedPage, setAppliedPage] = useState("");
    const [dateRange, setDateRange] = useState<
        [Dayjs | null, Dayjs | null] | null
    >(null);

    const fetchVisits = useCallback(
        async function () {
            setLoading(true);
            setError(null);

            const params: GetVisitsByDayParams = {
                limit: PAGE_SIZE,
                from: page,
                dir,
            };

            if (appliedPage) params.page = appliedPage;

            if (dateRange?.[0]) {
                params.startDate = dateRange[0].format("YYYY-MM-DD");

                // The backend applies endDate only when startDate is present
                if (dateRange[1]) {
                    params.endDate = dateRange[1].format("YYYY-MM-DD");
                }
            }

            try {
                const res = await getVisitsByDay(params);

                if (isApiError(res)) {
                    console.error("Failed to fetch visits by day:", res);

                    const msg =
                        typeof res.message === "string"
                            ? res.message
                            : "Something went wrong";

                    setError(msg);
                    message.error(msg);
                } else {
                    setVisits(res.data);
                    setTotalCount(res.totalCount);
                }
            } catch (error) {
                console.error(
                    "Unexpected error while fetching visits by day:",
                    error,
                );

                const msg = "Something went wrong. Please try again.";

                setError(msg);
                message.error(msg);
            } finally {
                setLoading(false);
            }
        },
        [page, dir, appliedPage, dateRange, message],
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

    function handleRangeChange(values: [Dayjs | null, Dayjs | null] | null) {
        setPage(1);
        setDateRange(values);
    }

    const handleTableChange: TableProps<StatbyDay>["onChange"] = function (
        _pagination,
        _filters,
        sorter,
    ) {
        const order = Array.isArray(sorter) ? sorter[0]?.order : sorter.order;

        // Clearing the sort falls back to the backend default direction
        setDir(order === "ascend" ? "asc" : "desc");
    };

    const columns: TableProps<StatbyDay>["columns"] = [
        {
            title: "Page",
            dataIndex: "page",
            key: "page",
        },
        {
            title: "Visited At",
            dataIndex: "visitedAt",
            key: "visitedAt",
            sorter: true,
            sortOrder: dir === "asc" ? "ascend" : "descend",
            render: function (value) {
                return new Date(String(value)).toLocaleDateString(undefined, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                });
            },
        },
        {
            title: "Session",
            dataIndex: "session",
            key: "session",
            // Client-side filter over the loaded rows — sessions are nullable
            filters: distinctFilterOptions(
                visits
                    .map(function (visit) {
                        return visit.session;
                    })
                    .filter(function (session) {
                        return session !== null;
                    }),
            ),
            onFilter: function (value, record) {
                return record.session === value;
            },
            render: function (value) {
                return value ?? "—";
            },
        },
        {
            title: "Source",
            dataIndex: "source",
            key: "source",
            filters: distinctFilterOptions(
                visits.map(function (visit) {
                    return visit.source;
                }),
            ),
            onFilter: function (value, record) {
                return record.source === value;
            },
        },
        {
            title: "Count",
            dataIndex: "count",
            key: "count",
            filters: distinctFilterOptions(
                visits.map(function (visit) {
                    return visit.count;
                }),
            ),
            onFilter: function (value, record) {
                return record.count === value;
            },
        },
    ];

    return (
        <section className="should-overflow-parent flex flex-col gap-6 justify-center w-full has-[*]:overflow-auto">
            <div className="rounded-lg p-6 border border-highlight shadow-lg bg-light-secondary">
                <h2 className="relative text-2xl font-semibold text-primary mb-6 pb-3 after:content-[''] after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:rounded-full after:bg-primary">
                    Visits by day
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
                            DatePicker: {
                                activeBorderColor: "var(--color-primary)",
                                hoverBorderColor: "var(--color-primary)",
                            },
                        },
                    }}
                >
                    {/* Server-side filters — applied explicitly, not while typing */}
                    <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center">
                        <div className="min-w-0 flex-1 flex items-center gap-2">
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

                        <DatePicker.RangePicker
                            disabled={loading}
                            value={dateRange}
                            onChange={handleRangeChange}
                        />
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
                    <Table<StatbyDay>
                        rowKey={function (record) {
                            return `visit-${record.page}-${record.visitedAt}-${record.session}`;
                        }}
                        columns={columns}
                        dataSource={visits}
                        loading={loading}
                        pagination={false}
                        scroll={{ x: 850, y: "70dvh" }}
                        onChange={handleTableChange}
                    />

                    <Pagination
                        current={page}
                        pageSize={PAGE_SIZE}
                        total={totalCount}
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

export default TrackerByDay;
