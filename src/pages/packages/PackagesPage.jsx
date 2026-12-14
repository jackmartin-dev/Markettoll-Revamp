import React, { useContext } from "react";
import PackageCard from "../../components/Packages/PackageCard";
import { SUBSCRIPTION_PLANS } from "../../constants/subscriptions";
import { AuthContext } from "../../context/authContext";

const PackagesPage = () => {
  const { user } = useContext(AuthContext);
  console.log("user >>>>", user);
  return (
    <div className="shell py-6">
      <div className="text-center">
        
        <p className="text-muted text-base font-medium lg:w-2/3 mx-auto mt-2">
          Welcome to Markettoll, where your journey towards success begins!
          Select the subscription plan that suits your needs and dive into a
          world of endless possibilities.
        </p>
      </div>

      <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-10">
        {SUBSCRIPTION_PLANS.map((p, index) => {
          return (
            <PackageCard
              key={index}
              index={index}
              title={p.title}
              features={p.features}
              duration={p.duration}
              endpoint={p.endpoint}
              planType={p.planType}
            />
          );
        })}
      </div>
    </div>
  );
};

export default PackagesPage;
