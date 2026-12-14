import { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { AuthContext } from "../../context/authContext";
import { toast } from "react-toastify";
import JobView from "../../components/jobs/JobView";
import { PublishActions } from "../../components/ui/ReviewLayout";
import { PageBack } from "../../components/ui/PageHeader";

const JobReviewPage = () => {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const location = useLocation();
  const jobData = location?.state?.jobData;

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!jobData) {
      navigate("/add-job");
    }
  }, [jobData, navigate]);

  const uploadJob = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${BASE_URL}/users/create-job`, jobData, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
      });

      if (response.data.success) {
        toast.success(response.data.message);
        localStorage.setItem("jobId", JSON.stringify(response.data.data));
        // navigate("/boost-job", {
        //   state: {
        //     from: window.location.href,
        //     type: "job",
        //     id: response?.data?.data?._id,
        //   },
        // });
        navigate("/")
        return response.data;
      }
    } catch (error) {
      console.error("Error uploading job:", error);
      toast.error(error?.response?.data?.message || "Failed to post job");
    } finally {
      setLoading(false);
    }
  };

  const handleNavigateBack = () => {
    navigate("/add-job", {
      state: { jobData: location?.state?.jobData },
    });
  };

  if (!jobData) return null;

  return (
    <div className="shell py-5">
      <PageBack onClick={handleNavigateBack} />
      <JobView
        job={jobData}
        actions={<PublishActions label="Post job" onPublish={uploadJob} onEdit={handleNavigateBack} loading={loading} />}
      />
    </div>
  );
};

export default JobReviewPage;
