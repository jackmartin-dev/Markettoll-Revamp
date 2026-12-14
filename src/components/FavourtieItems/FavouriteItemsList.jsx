import React, { useContext, useEffect, useState } from "react";
import ProductCard from "../Global/ProductCard";
import { AuthContext } from "../../context/authContext";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import FavoriteProductCard from "../Global/FavoriteProductCard";
import { SkeletonGrid } from "../ui/Skeletons";
import { toast } from "react-toastify";
import FavoriteServiceCard from "./FavouriteServiceCard";
import { askLogin } from "../ui/loginPrompt";
import Tabs from "../ui/Tabs";
import { confirmUnsave } from "../ui/confirm";

const FavouriteItemsList = () => {
  const [showServices, setShowServices] = useState(false);
  const [products, setProducts] = useState(null);
  const [services, setServices] = useState(null);
  const { user, fetchUserProfile } = useContext(AuthContext);
  const [page, setPage] = useState(1);

  const fetchProducts = async () => {
    const options = user?.token
      ? {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      : {};
    try {
      const res = await axios.get(
        `${BASE_URL}/users/wishlist-products?page=${page}`,
        options
      );
      setProducts(res?.data?.data || []);
    } catch (error) {
      console.log("home screen products err >>>>", error);
      setProducts((current) => current || []);
    }
  };
  const fetchServices = async () => {
    const options = user?.token
      ? {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      : {};
    try {
      const res = await axios.get(
        `${BASE_URL}/users/wishlist-services?page=${page}`,
        options
      );
      // console.log("wishlist-services >>>", res?.data);
      setServices(res?.data?.data || []);
    } catch (error) {
      console.log("home screen products err >>>>", error);
      setServices((current) => current || []);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchServices();
  }, []);

  const handleRemoveFromFavorite = async (id) => {
    if (user?.token) {
      if (!(await confirmUnsave("product"))) return;
      try {
        const res = await axios.delete(
          `${BASE_URL}/users/wishlist-product/${id}`,
          {
            headers: {
              Authorization: `Bearer ${user?.token}`,
            },
          }
        );
        console.log("product removed from favorite >>>>>", res);
        if (res?.status == 200) {
          fetchUserProfile();
          fetchProducts();
          // toast.success(res?.data?.message);
        }
      } catch (error) {
        console.log("product removed from favorite err >>>>>", error);
        toast.error(error?.response?.data?.message);
      }
    } else {
      askLogin("save this to your favourites");
    }
  };
  const handleRemoveServiceFromFavorite = async (id) => {
    if (user?.token) {
      if (!(await confirmUnsave("service"))) return;
      try {
        const res = await axios.delete(
          `${BASE_URL}/users/wishlist-service/${id}`,
          {
            headers: {
              Authorization: `Bearer ${user?.token}`,
            },
          }
        );
        console.log("product removed from favorite >>>>>", res);
        if (res?.status == 200) {
          fetchUserProfile();
          fetchServices();
          // toast.success(res?.data?.message);
        }
      } catch (error) {
        console.log("product removed from favorite err >>>>>", error);
        toast.error(error?.response?.data?.message);
      }
    } else {
      askLogin("save this to your favourites");
    }
  };

  const handleShowServices = (category) => {
    if (category == "services") {
      setShowServices(true);
    } else {
      setShowServices(false);
    }
  };

  if (showServices ? !services : !products) {
    return <SkeletonGrid count={8} className="mt-10 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4" />;
  }
  return (
    <div className="min-h-[60vh] w-full">
      <Tabs
        label="Saved items"
        value={showServices ? "services" : "products"}
        onChange={handleShowServices}
        items={[
          { key: "products", label: "Products" },
          { key: "services", label: "Services" },
        ]}
      />
      {showServices ? (
        // services
        <div className="w-full grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4 mt-10">
          {services?.length > 0 ? (
            <>
              {services?.map((service, index) => {
                return (
                  <FavoriteServiceCard
                    service={service}
                    key={index}
                    handleRemoveFromFavorite={handleRemoveServiceFromFavorite}
                  />
                );
              })}
            </>
          ) : (
            <h3 className="text-ink tracking-tight font-bold">No Services Added Yet.</h3>
          )}
        </div>
      ) : (
        // products
        <div className="w-full grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4 mt-10">
          {products?.length > 0 ? (
            <>
              {products?.map((product, index) => {
                return (
                  <FavoriteProductCard
                    product={product}
                    key={index}
                    handleRemoveFromFavorite={handleRemoveFromFavorite}
                  />
                );
              })}
            </>
          ) : (
            <h3 className="text-ink tracking-tight font-bold">No Products Found</h3>
          )}
        </div>
      )}
    </div>
  );
};

export default FavouriteItemsList;
