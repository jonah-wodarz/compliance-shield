import { useRoute } from "./state/route";
import { DemoView } from "./views/DemoView";
import { UploadPage } from "./views/UploadPage";

export function App() {
  const route = useRoute();
  if (route.name === "upload") {
    return (
      <div className="standalone-upload">
        <UploadPage token={route.token} />
      </div>
    );
  }
  return <DemoView plan={route.plan} />;
}
