import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { A11y } from "swiper/modules";
import "swiper/css";
import { FiArrowRight, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { BASE_URL } from "../../api/api";
import ProductCard from "../Global/ProductCard";
import { SkeletonGrid } from "../ui/Skeletons";

/** A row of other listings from the same category. */
const RelatedProducts = ({ category, currentId }) => {
  const [products, setProducts] = useState(null);
  const [swiper, setSwiper] = useState(null);

  useEffect(() => {
    if (!category) return;
    let cancelled = false;
    axios
      .get(
        `${BASE_URL}/users/home-screen-searched-products?name=&category=${encodeURIComponent(
          category
        )}&subCategory=&page=1&limit=13`
      )
      .then((res) => {
        const list = res?.data?.data?.products || [];
        if (!cancelled) setProducts(list.filter((item) => item._id !== currentId).slice(0, 12));
      })
      .catch(() => !cancelled && setProducts([]));
    return () => {
      cancelled = true;
    };
  }, [category, currentId]);

  if (products && !products.length) return null;

  const arrow = "grid h-11 w-11 place-items-center rounded-full border border-line text-xl transition hover:border-ink";

  return (
    <section aria-labelledby="related-title" className="py-12">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <h2 id="related-title" className="text-2xl font-bold tracking-tight lg:text-[28px]">
          More in {category}
        </h2>
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Previous products" onClick={() => swiper?.slidePrev()} className={arrow}>
            <FiChevronLeft />
          </button>
          <button type="button" aria-label="Next products" onClick={() => swiper?.slideNext()} className={arrow}>
            <FiChevronRight />
          </button>
        </div>
      </div>

      {products ? (
        <Swiper
          modules={[A11y]}
          onSwiper={setSwiper}
          spaceBetween={20}
          slidesPerView={1.4}
          slidesPerGroup={1}
          breakpoints={{
            640: { slidesPerView: 2.2 },
            1024: { slidesPerView: 3.4, slidesPerGroup: 3 },
            1280: { slidesPerView: 4.4, slidesPerGroup: 4 },
          }}
        >
          {products.map((item) => (
            <SwiperSlide key={item._id} className="!h-auto">
              <ProductCard product={item} />
            </SwiperSlide>
          ))}
        </Swiper>
      ) : (
        <SkeletonGrid count={4} className="grid grid-cols-2 gap-5 lg:grid-cols-4" />
      )}

      <div className="mt-8 flex justify-center">
        <Link
          to={`/home/categories/${encodeURIComponent(category ?? "")}`}
          className="btn h-12 border border-ink px-8 text-ink hover:bg-ink hover:text-white"
        >
          Explore all {category} <FiArrowRight />
        </Link>
      </div>
    </section>
  );
};

export default RelatedProducts;
