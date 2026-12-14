import { useLocation } from "react-router-dom";

const SettingsLayout = ({ page }) => {
  const { pathname } = useLocation();

  return (
    <div className="shell py-4 lg:py-6">
      <div key={pathname} className="enter max-w-3xl">
        {page}
      </div>
    </div>
  );
};

export default SettingsLayout;
