import React, { useContext, useEffect, useState, useMemo } from "react";
import { FiPlus, FiTag } from "react-icons/fi";
import { LuPackage } from "react-icons/lu";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { BASE_URL } from "../../api/api";
import { AuthContext } from "../../context/authContext";
import { RowSkeletons } from "../ui/Skeletons";
import DiscountCard from "./DiscountCard";
import CreateDiscount from "./CreateDiscount";
import Tabs from "../ui/Tabs";
import { confirmAction } from "../ui/confirm";

const TABS = [
  { key: "ACTIVE", label: "Active" },
  { key: "UPCOMING", label: "Upcoming" },
  { key: "EXPIRED", label: "Expired" },
];

const ManageDiscounts = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("ACTIVE");
  const [discounts, setDiscounts] = useState([]);
  const [loading, setLoading] = useState(true);

  // View mode: 'list' | 'create' | 'edit'
  const [view, setView] = useState("list");
  const [selectedDiscount, setSelectedDiscount] = useState(null);

  // Delete modal state

  useEffect(() => {
    if (user?.token) {
      fetchDiscounts();
    }
  }, [user?.token]);

  const fetchDiscounts = async () => {
    setLoading(true);
    try {
      // GET /users/discounts
      const res = await axios.get(`${BASE_URL}/users/discounts`, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
      });
      const data = res?.data?.data || res?.data?.discounts || res?.data || [];
      setDiscounts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching discounts:", error);
    } finally {
      setLoading(false);
    }
  };

  // Classify discounts into Active, Upcoming, Expired
  const classifiedDiscounts = useMemo(() => {
    const now = new Date();

    const active = [];
    const upcoming = [];
    const expired = [];

    discounts.forEach((d) => {
      const status = d?.status?.toUpperCase();

      if (status === "ACTIVE") {
        active.push(d);
        return;
      }
      if (status === "UPCOMING") {
        upcoming.push(d);
        return;
      }
      if (status === "EXPIRED") {
        expired.push(d);
        return;
      }

      const startDate =
        d?.startDate || d?.validFrom
          ? new Date(d?.startDate || d?.validFrom)
          : null;
      const endDate =
        d?.endDate || d?.validUntil
          ? new Date(d?.endDate || d?.validUntil)
          : null;

      if (!startDate && !endDate) {
        active.push(d);
      } else if (startDate && now < startDate) {
        upcoming.push(d);
      } else if (endDate && now > endDate) {
        expired.push(d);
      } else {
        active.push(d);
      }
    });

    return { active, upcoming, expired };
  }, [discounts]);

  const currentTabDiscounts = useMemo(() => {
    if (activeTab === "ACTIVE") return classifiedDiscounts.active;
    if (activeTab === "UPCOMING") return classifiedDiscounts.upcoming;
    if (activeTab === "EXPIRED") return classifiedDiscounts.expired;
    return [];
  }, [activeTab, classifiedDiscounts]);

  const handleEdit = (discount) => {
    setSelectedDiscount(discount);
    setView("edit");
  };

  const handlePromptDelete = async (discount) => {
    if (!discount?._id) return;
    const sure = await confirmAction({
      title: "Delete discount?",
      message: "Its products go back to their normal price.",
    });
    if (!sure) return;
    try {
      await axios.delete(`${BASE_URL}/users/discounts/${discount._id}`, {
        headers: { Authorization: `Bearer ${user?.token}` },
      });
      toast.success("Discount deleted successfully");
      fetchDiscounts();
    } catch (error) {
      console.error("Error deleting discount:", error);
      toast.error(
        error?.response?.data?.message || error?.response?.data?.error || "Failed to delete discount"
      );
    }
  };

  const handleCreateOrUpdateSuccess = () => {
    setView("list");
    setSelectedDiscount(null);
    fetchDiscounts();
  };

  if (view === "create" || view === "edit") {
    return (
      <CreateDiscount
        editingDiscount={selectedDiscount}
        onBack={() => {
          setView("list");
          setSelectedDiscount(null);
        }}
        onSuccess={handleCreateOrUpdateSuccess}
      />
    );
  }

  return (
    <div className="shell py-6">
      <div className="w-full bg-white border border-line shadow-card rounded-3xl p-6 lg:p-10 min-h-[85vh] flex flex-col justify-between">
        <div>
          {/* Top Bar */}
          <div className="w-full flex flex-col sm:flex-row sm:items-center justify-end gap-4 pb-6 border-b border-gray-200/60">

            <button
              type="button"
              onClick={() => {
                setSelectedDiscount(null);
                setView("create");
              }}
              className="blue-bg hover:bg-[#0086d1] text-white font-bold px-6 py-3 rounded-full flex items-center justify-center gap-2 transition-all shadow-md active:scale-95 text-sm"
            >
              <FiPlus className="text-lg" />
              <span>Create Discount</span>
            </button>
          </div>

          {/* Filter Tabs Bar */}
          <div className="flex items-center gap-2 mt-6">
            <Tabs
              label="Discount status"
              value={activeTab}
              onChange={setActiveTab}
              items={TABS.map((tab) => ({
                key: tab.key,
                label: `${tab.label} (${classifiedDiscounts[tab.key.toLowerCase()].length})`,
              }))}
            />
          </div>

          {/* Grid of Discounts */}
          <div className="mt-8">
            {loading && !currentTabDiscounts.length ? (
              <RowSkeletons count={4} />
            ) : currentTabDiscounts.length === 0 ? (
              <div className="w-full min-h-[45vh] bg-white rounded-2xl p-12 border border-gray-100 flex flex-col items-center justify-center text-center shadow-xs">
                <div className="w-20 h-20 rounded-full bg-[#E5F6FD] flex items-center justify-center text-[#0098EA] mb-4">
                  <FiTag className="w-9 h-9" />
                </div>
                <h3 className="text-lg font-bold text-gray-900">
                  No {activeTab.toLowerCase()} discounts
                </h3>
                <p className="text-xs md:text-sm text-gray-500 mt-1 max-w-md">
                  {activeTab === "ACTIVE"
                    ? "You currently have no active discounts running. Create one to boost your product sales!"
                    : activeTab === "UPCOMING"
                    ? "No upcoming discounts scheduled."
                    : "No expired discounts found."}
                </p>
                {activeTab === "ACTIVE" && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedDiscount(null);
                      setView("create");
                    }}
                    className="mt-6 blue-bg hover:bg-[#0086d1] text-white font-bold px-6 py-2.5 rounded-full text-sm transition-all shadow-md active:scale-95 flex items-center gap-2"
                  >
                    <FiPlus className="text-base" />
                    Create Your First Discount
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {currentTabDiscounts.map((discount) => (
                  <DiscountCard
                    key={discount._id}
                    discount={discount}
                    onEdit={handleEdit}
                    onDelete={handlePromptDelete}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ManageDiscounts;
