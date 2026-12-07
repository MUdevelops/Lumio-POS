import React from "react";
import { useAuth } from "../../features/auth/store/authStore.js";
import { Icon } from "../../assets/icons";

const PRESET_LABEL = { retail: "Retail store", restaurant: "Restaurant / cafe", pharmacy: "Pharmacy", salon: "Salon / services" };

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function DashboardPage() {
  const { user, business } = useAuth();
  const flags = Object.entries(business?.flags ?? {}).filter(([, on]) => on).map(([k]) => k);

  return (
    <>
      <div className="page-head"><h1>{greeting()}, {user.name.split(" ")[0]}</h1></div>
      <div className="grid-cards">
        <div className="card">
          <Icon name="register" size={28} className="lumio-icon--brand" />
          <h3>{business?.name}</h3>
          <p className="muted-text">{PRESET_LABEL[business?.preset] ?? business?.preset} · {business?.currencyCode}</p>
        </div>
        <div className="card">
          <Icon name="settings" size={28} className="lumio-icon--brand" />
          <h3>Features on</h3>
          <p className="muted-text">{flags.length ? flags.join(", ") : "none"}</p>
        </div>
        <div className="card">
          <h3>Build progress</h3>
          <ul className="step-list">
            <li className="done">Foundation & database</li>
            <li className="done">PIN login, roles, staff</li>
            <li>Products</li><li>Sales screen</li><li>Receipts</li><li>Customers</li><li>Inventory</li><li>Reports</li>
          </ul>
        </div>
      </div>
    </>
  );
}
