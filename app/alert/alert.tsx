import { AlertInfo } from "@/components/alert";

const TestAlert = () => {
  return (
    <div className="m-10">
      <AlertInfo title="Info Alert" variant="info">
        This is an info alert.
      </AlertInfo>

      <AlertInfo title="Success Alert" variant="success">
        This is a success alert.
      </AlertInfo>

      <AlertInfo title="Warning Alert" variant="warning">
        This is a warning alert.
      </AlertInfo>

      <AlertInfo title="Error Alert" variant="error">
        This is an error alert.
      </AlertInfo>
    </div>
  );
};

export default TestAlert;

