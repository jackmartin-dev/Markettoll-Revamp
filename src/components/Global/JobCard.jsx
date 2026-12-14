import React from "react";
import { FaMapMarkerAlt, FaBriefcase, FaBuilding, FaClock } from "react-icons/fa";
import { Link } from "react-router-dom";

const JobCard = ({ job }) => {
  const truncateText = (text, maxLength) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  };

  const details = [
    { Icon: FaBriefcase, value: job.employmentType },
    { Icon: FaBuilding, value: job.workplace },
    { Icon: FaClock, value: job.shiftType },
  ].filter((detail) => detail.value);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-line">
      <div className="bg-gradient-to-br from-brand-soft to-white px-4 pb-3 pt-4 sm:px-6 sm:pb-4 sm:pt-6">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand to-brand-deep text-white">
            <FaBriefcase />
          </span>
          <span className="min-w-0 truncate text-xs font-bold text-brand-deep">
            {job.jobCategory}
          </span>
        </div>
        <h3 className="mt-3 line-clamp-2 text-lg sm:mt-4 sm:text-xl font-bold leading-snug tracking-tight text-ink">
          {job.jobTitle}
        </h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
          <FaMapMarkerAlt className="text-xs" />
          {job.city}, {job.state} {job.zipCode}
        </p>
      </div>

      <div className="flex flex-1 flex-col px-4 pb-4 sm:px-6 sm:pb-6">
        <div className="mt-3 flex flex-wrap gap-2 sm:mt-4">
          {details.map(({ Icon, value }, index) => (
            <span key={index} className="tag">
              <Icon className="text-[10px]" />
              {value}
            </span>
          ))}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted max-sm:hidden">
          {truncateText(job.description, 120)}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4 sm:pt-5">
          {job.pay ? (
            <span className="text-xl font-black text-emerald-700">{/^\d/.test(job.pay) ? `$${job.pay}` : job.pay}</span>
          ) : (
            <span />
          )}
          <Link to={`/job/${job._id}`} className="btn-primary">
            View details
          </Link>
        </div>
      </div>
    </article>
  );
};

export default JobCard;
