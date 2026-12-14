import { Panel, SuccessDialog } from "../../components/Settings/ui";
import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../context/authContext";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import Loader from "../../components/Global/Loader";
import { confirmAction } from "../../components/ui/confirm";

const SettingsDeactivateListingPage = () => {
  const [deactivated, setDeactivated] = useState(false);
  const [isDeactivated, setIsDeactivated] = useState(false);
  const [listingCount, setListingCount] = useState("");
  const { user, fetchUserProfile, userProfile } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [activating, setActivating] = useState(false);

  const fetchListingCount = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${BASE_URL}/users/listings-visible-count`, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
      });
      // console.log("listing count >>>", res?.data);
      setListingCount(res?.data?.data);
    } catch (error) {
      console.log("listing count err >>>", error?.response?.data?.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchListingCount();
  }, []);

  const handleDeactivation = async () => {
    const url =
      userProfile?.status === "active"
        ? `${BASE_URL}/users/deactivate`
        : `${BASE_URL}/users/activate`;
    if (userProfile?.status === "active") {
      const sure = await confirmAction({
        title: "Deactivate your listings?",
        message: "Customers won't see them, and you won't get orders or inquiries until you activate again.",
        confirmLabel: "Deactivate",
      });
      if (!sure) return;
    }
    try {
      setActivating(true);
      const res = await axios.post(
        url,
        {},
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
      console.log("activation res >>>", res);
      if (res?.status == 201) {
        fetchListingCount();
        fetchUserProfile();
        setDeactivated(!deactivated);
        if (deactivated) {
          setIsDeactivated(!isDeactivated);
        }
      }
    } catch (error) {
      console.log("activation error >>", error?.response?.data?.message);
    } finally {
      setActivating(false);
    }
  };

  const handleCloseModal = () => {
    setDeactivated(!deactivated);
  };

  // if (loading) {
  //   return <Loader />;
  // }

  const active = userProfile?.status === "active";

  return (
    <Panel>
      <div className="rounded-3xl bg-gradient-to-br from-brand-night via-brand-deep to-brand p-6 text-white">
        <p className="text-5xl font-black tracking-tight">{listingCount}</p>
        <p className="mt-1 text-sm text-white/75">Total active listings</p>
      </div>
      <p className="my-4 text-sm text-muted">
        A deactivated listing is hidden from customers, and you will not receive orders or inquiries for it.
      </p>
      <button type="button" onClick={handleDeactivation} className={`${active ? "btn-primary" : "btn-danger"} w-full !py-3`}>
        {active ? "Deactivate listings" : "Activate listings"}
      </button>
      <SuccessDialog
        open={deactivated}
        onClose={handleCloseModal}
        title="Done"
        text={`Your listings have successfully ${isDeactivated ? "activated" : "deactivated"}.`}
      />
    </Panel>
  );
};

export default SettingsDeactivateListingPage;
