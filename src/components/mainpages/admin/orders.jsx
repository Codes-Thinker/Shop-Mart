import { Link } from "react-router";
import { ADMIN_PATH } from "../../../routes/adminpath";
import { useState } from "react";
import toast from "react-hot-toast";
import { FiCheckCircle, FiClock, FiTruck, FiXCircle } from "react-icons/fi";
import { CUSTOMERS, NOW, STATUSES, customerOf, downloadCsv, fmtDate, getOrders, saveStatus } from "../../../data/admindata";
import { Initials, STATUS_LABEL, fmtMoney } from "../../pages/admin/ui";
import DataTable, { Menu, TONES, primary } from "../../pages/admin/datatable";

const LOOK = {
  processing: ["amber", FiClock],
  shipped: ["sky", FiTruck],
  delivered: ["emerald", FiCheckCircle],
  cancelled: ["rose", FiXCircle],
};

export default function AdminOrders() {
  const [list, setList] = useState(getOrders);

  const change = (o, next) => {
    saveStatus(o.id, next);
    setList(getOrders());
    toast.success(`${o.id} marked as ${STATUS_LABEL[next].toLowerCase()}`);
  };

  const columns = [
    ["Order", (o) => <Link to={`${ADMIN_PATH}/orders/${o.id}`} className="font-semibold hover:text-accent hover:underline">{o.id}</Link>],
    ["Customer", (o) => (
      <div className="flex items-center gap-3">
        <Initials name={customerOf(o)?.name || "?"} />
        {customerOf(o)?.name}
      </div>
    )],
    ["Date", (o) => fmtDate(o.date)],
    ["Items", (o) => o.lines.reduce((n, l) => n + l.qty, 0)],
    ["Total", (o) => <span className="font-semibold text-accent">{fmtMoney(o.total)}</span>],
    ["Status", (o) => (
      <Menu label={`Status of ${o.id}`} value={o.status} onChange={(v) => change(o, v)}
        options={STATUSES.map((s) => [s, STATUS_LABEL[s]])}
        className={`h-9 w-36 rounded-full px-4 text-xs font-semibold before:h-2 before:w-2 before:rounded-full before:bg-current ${TONES[LOOK[o.status]?.[0] || "sky"].tile}`} />
    )],
  ];

  return (
    <DataTable
      title="Orders"
      text="Search, filter and update every order."
      actions={(shown) => <button type="button" onClick={() => downloadCsv(shown)} className={primary}>Export CSV</button>}
      cards={STATUSES.map((s) => ({
        label: STATUS_LABEL[s],
        count: list.filter((o) => o.status === s).length,
        key: "status",
        value: s,
        tone: LOOK[s]?.[0] || "sky",
        icon: LOOK[s]?.[1] || FiClock,
      }))}
      rows={list}
      columns={columns}
      rowKey={(o) => o.id}
      search={(o) => `${o.id} ${customerOf(o)?.name}`}
      placeholder="Search order number or customer"
      filters={[
        { key: "status", label: "Status", options: STATUSES.map((s) => [s, STATUS_LABEL[s]]), test: (o, v) => o.status === v },
        { key: "buyer", label: "Customer", options: CUSTOMERS.map((c) => [c.id, c.name]), test: (o, v) => o.customerId === v },
        { key: "days", label: "Date", options: [["7", "Last 7 days"], ["30", "Last 30 days"], ["90", "Last 90 days"]], test: (o, v) => NOW - o.date <= v * 86400000 },
      ]}
      sorts={[
        ["Newest", (a, b) => b.date - a.date],
        ["Oldest", (a, b) => a.date - b.date],
        ["Total: high", (a, b) => b.total - a.total],
      ]}
    />
  );
}