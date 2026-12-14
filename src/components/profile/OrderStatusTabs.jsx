import React from "react";
import { ORDER_STATUS_TABS } from "./orderTrackingUtils";
import Tabs from "../ui/Tabs";

const OrderStatusTabs = ({ activeTab, onChange }) => (
  <div className="mt-5">
    <Tabs
      label="Order status"
      value={activeTab}
      onChange={onChange}
      items={ORDER_STATUS_TABS.map((tab) => ({ key: tab, label: tab }))}
    />
  </div>
);

export default OrderStatusTabs;
