import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { FiAlertCircle, FiSearch } from "react-icons/fi";
import { BASE_URL } from "../../api/api";
import JobView from "./JobView";
import { PageBack } from "../ui/PageHeader";
import EmptyState from "../ui/EmptyState";

const JobSkeleton = () => (
  <div className="shell grid gap-6 py-6 lg:grid-cols-[minmax(0,1fr)_360px]" role="status" aria-label="Loading">
    <div className="space-y-6">
      <span className="shimmer block h-52 rounded-3xl" />
      <span className="shimmer block h-72 rounded-3xl" />
    </div>
    <span className="shimmer block h-64 rounded-3xl" />
  </div>
);

const JobDetailsPage = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (jobId) {
      fetchJobDetails();
    }
  }, [jobId]);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await axios.get(`${BASE_URL}/users/get-jobs/${jobId}`);

      console.log("Job details response:", res);
      setJob(res?.data?.job || res?.data);
    } catch (err) {
      console.error("Error fetching job details:", err);
      setError("Failed to load job details. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <JobSkeleton />;

  if (error || !job) {
    return (
      <div className="shell py-10">
        <EmptyState
          icon={error ? FiAlertCircle : FiSearch}
          title={error ? "This job didn't load" : "Job not found"}
          text={error || "It may have been removed."}
        >
          {error && (
            <button type="button" onClick={fetchJobDetails} className="btn-primary">
              Try again
            </button>
          )}
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="shell py-6">
      <PageBack onClick={() => navigate(-1)} />
      <JobView job={job} />
    </div>
  );
};

export default JobDetailsPage;
