import { useContext, useEffect, useState } from "react";
import axios from "axios";
import { AuthContext } from "../../context/authContext";
import { BASE_URL } from "../../api/api";
import { Airplane } from "../../assets/export";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaHeart } from "react-icons/fa6";
import { FiArrowLeft, FiHeart } from "react-icons/fi";
import ListingTile from "../ui/ListingTile";
import { SkeletonCards } from "../ui/Skeletons";
import { askLogin } from "../ui/loginPrompt";
import { confirmUnsave } from "../ui/confirm";

export default function AllBoostedProducts() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);

  const [myProducts, setMyProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  // Fetch products
  const fetchMyProducts = async () => {
    if (!hasMore || loading) return;
    setLoading(true);
    try {
      const res = await axios.get(
        `${BASE_URL}/users/get-boosted-products?page=${page}`
      );
      const newProducts = res?.data?.data || [];

      if (newProducts.length === 0) setHasMore(false);

      setMyProducts((prev) => [...prev, ...newProducts]);
    } catch (error) {
      console.error(error);
      toast.error(error?.response?.data?.message || "Error fetching featured products");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyProducts();
  }, [page]);

  // Favorite handlers
  const handleAddToFavorite = async (item) => {
    if (!user?.token) return askLogin("save this to your favourites");
    try {
      await axios.post(
        `${BASE_URL}/users/wishlist-product/${item?._id}`,
        {},
        { headers: { Authorization: `Bearer ${user?.token}` } }
      );
      setMyProducts((prev) =>
        prev.map((p) => (p._id === item._id ? { ...p, isWishListed: true } : p))
      );
      toast.success("Added to wishlist");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Error adding favorite");
    }
  };

  const handleRemoveFromFavorite = async (item) => {
    if (!user?.token) return askLogin("save this to your favourites");
    if (!(await confirmUnsave())) return;
    try {
      await axios.delete(`${BASE_URL}/users/wishlist-product/${item?._id}`, {
        headers: { Authorization: `Bearer ${user?.token}` },
      });
      setMyProducts((prev) =>
        prev.map((p) =>
          p._id === item._id ? { ...p, isWishListed: false } : p
        )
      );
      toast.success("Removed from wishlist");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Error removing favorite");
    }
  };

  // Infinite scroll using window scroll
  useEffect(() => {
    let debounceTimer = null;

    const handleScroll = () => {
      if (debounceTimer) clearTimeout(debounceTimer);

      debounceTimer = setTimeout(() => {
        if (
          window.innerHeight + window.scrollY >=
            document.body.scrollHeight - 150 &&
          !loading &&
          hasMore
        ) {
          setPage((prev) => prev + 1);
        }
      }, 150); // 150ms debounce
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (debounceTimer) clearTimeout(debounceTimer);
    };
  }, [loading, hasMore]);

  return (
    <div className="shell min-h-[70vh] py-8">
      
      

      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        {myProducts?.map((item) => (
          <ListingTile
            key={item._id}
            product={item}
            onOpen={() => navigate(`/products/${item?._id}`)}
            action={
              <button
                type="button"
                aria-label={item?.isWishListed ? "Remove from favourites" : "Add to favourites"}
                aria-pressed={Boolean(item?.isWishListed)}
                className="glass absolute right-3 top-3 z-10 grid h-10 w-10 place-items-center rounded-full text-lg shadow-sm transition hover:scale-110 active:scale-95"
                onClick={() =>
                  item?.isWishListed
                    ? handleRemoveFromFavorite(item)
                    : handleAddToFavorite(item)
                }
              >
                {item?.isWishListed ? <FaHeart className="text-sale" /> : <FiHeart />}
              </button>
            }
          />
        ))}
        {loading && <SkeletonCards count={4} />}
      </div>

      {!loading && !myProducts.length && (
        <p className="surface p-10 text-center text-muted">
          No featured products right now.
        </p>
      )}
    </div>
  );
}
