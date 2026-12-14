import React, { useState } from "react";
import OrdersReceived from "./OrdersReceived";
import OrdersPlaced from "./OrdersPlaced";
import Tabs from "../ui/Tabs";

const OrderHistoryList = () => {
  const [view, setView] = useState("placed");

  return (
    <div className="surface w-full p-5 lg:p-7">
      <Tabs
        label="Order type"
        value={view}
        onChange={setView}
        items={[
          { key: "placed", label: "Orders placed" },
          { key: "received", label: "Orders received" },
        ]}
      />
      <div key={view} className="enter">
        {view === "received" ? <OrdersReceived /> : <OrdersPlaced />}
      </div>
    </div>
  );
};

export default OrderHistoryList;
