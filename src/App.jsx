import "./App.css";
import AppRoutes from "./routes/AppRoutes";
import NoticeHost from "./components/ui/NoticeHost";
import { useRecede } from "./components/ui/useRecede";

function App() {
  useRecede();
  return (
    <>
      <AppRoutes />
      <NoticeHost />
    </>
  );
}

export default App;
