import { Link } from "react-router";
import { ADMIN_PATH } from "../../../routes/adminpath";
import { useMemo } from "react";
import toast from "react-hot-toast";
import { FiRepeat, FiShoppingBag, FiUserX, FiUsers } from "react-icons/fi";
import { customerStats, fmtDate, getOrders } from "../../../data/admindata";
import { Initials, fmtMoney } from "../../pages/admin/ui";
import DataTable, { RemoveButton, useStored } from "../../pages/admin/datatable";

const TYPES = {
  repeat: (c) => c.orders > 1,
  once: (c) => c.orders === 1,
  none: (c) => c.orders === 0,
};

export default function AdminCustomers() {
  const all = useMemo(() => customerStats(getOrders()), []);
  const [removed, setRemoved] = useStored("sm_admin_removed_customers", []);
  const rows = all.filter((c) => !removed.includes(c.id));
  const spent = rows.reduce((n, c) => n + c.spent, 0);
  const count = (type) => rows.filter(TYPES[type]).length;

  const columns = [
    ["Customer", (c) => (
      <div className="flex items-center gap-3">
        <Initials name={c.name} />
        <div><p><Link to={`${ADMIN_PATH}/customers/${encodeURIComponent(c.id)}`} className="font-semibold hover:text-accent hover:underline">{c.name}</Link></p><p className="text-xs text-muted">{c.email}</p></div>
      </div>
    )],
    ["City", (c) => c.city],
    ["Orders", (c) => c.orders],
    ["Spent", (c) => <span className="font-semibold text-accent">{fmtMoney(c.spent)}</span>],
    ["Last order", (c) => (c.last ? fmtDate(c.last) : "None yet")],
    ["Actions", (c) => (
      <RemoveButton label={`Remove ${c.name}`} onConfirm={() => { setRemoved([...removed, c.id]); toast.success(`${c.name} removed`); }} />
    )],
  ];

  return (
    <DataTable
      title="Customers"
      text={`${fmtMoney(spent)} total spent, ${fmtMoney(rows.length ? spent / rows.length : 0)} on average`}
      cards={[
        { label: "All customers", count: rows.length, tone: "sky", icon: FiUsers },
        { label: "Repeat buyers", count: count("repeat"), key: "type", value: "repeat", tone: "emerald", icon: FiRepeat },
        { label: "One order", count: count("once"), key: "type", value: "once", tone: "amber", icon: FiShoppingBag },
        { label: "No orders", count: count("none"), key: "type", value: "none", tone: "rose", icon: FiUserX },
      ]}
      rows={rows}
      columns={columns}
      rowKey={(c) => c.id}
      search={(c) => `${c.name} ${c.email} ${c.city}`}
      placeholder="Search name, email or city"
      filters={[
        { key: "city", label: "City", options: [...new Set(all.map((c) => c.city))].sort().map((v) => [v, v]), test: (c, v) => c.city === v },
        { key: "type", label: "Buyer type", options: [["repeat", "Repeat buyers"], ["once", "One order"], ["none", "No orders"]], test: (c, v) => TYPES[v](c) },
      ]}
      sorts={[
        ["Top spent", (a, b) => b.spent - a.spent],
        ["Most orders", (a, b) => b.orders - a.orders],
        ["Name", (a, b) => a.name.localeCompare(b.name)],
      ]}
    />
  );
}