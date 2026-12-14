import { toast } from "react-toastify";
import { FiBriefcase, FiCalendar, FiClock, FiCopy, FiHome, FiLink, FiMail, FiMapPin, FiPhone } from "react-icons/fi";

const CONTACT = {
  email: { icon: FiMail, label: "Email your application to" },
  phone: { icon: FiPhone, label: "Call to apply" },
  "application link": { icon: FiLink, label: "Apply at this link" },
};

/** A job as applicants see it. `actions` replaces the copy button, e.g. on review. */
const JobView = ({ job, actions }) => {
  const contact = job.applicationTypeValue && CONTACT[job.applicationType?.toLowerCase()];
  const location = [job.city, job.state, job.zipCode].filter(Boolean).join(", ");
  const facts = [
    [FiBriefcase, "Employment", job.employmentType],
    [FiHome, "Workplace", job.workplace],
    [FiClock, "Shift", job.shiftType],
    [FiMapPin, "Location", location],
  ].filter(([, , value]) => value);

  const copyContact = async () => {
    try {
      await navigator.clipboard.writeText(job.applicationTypeValue.trim());
      toast.success("Copied");
    } catch (error) {
      toast.error(error?.response?.data?.message || "Could not copy");
    }
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="min-w-0 space-y-6">
        <header className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-brand-night via-brand-deep to-brand p-5 text-white sm:rounded-[32px] sm:p-8 shadow-lift">
          <div aria-hidden="true" className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-white/15 blur-3xl" />
          <div className="relative">
            {job.jobCategory && (
              <span className="inline-block rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-sm font-bold backdrop-blur">
                {job.jobCategory}
              </span>
            )}
            <h2 className="mt-4 text-3xl font-black leading-tight tracking-tight lg:text-4xl">{job.jobTitle}</h2>
            <p className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-white/80">
              {location && (
                <span className="flex items-center gap-2">
                  <FiMapPin /> {location}
                </span>
              )}
              {job.createdAt && (
                <span className="flex items-center gap-2">
                  <FiCalendar /> Posted {new Date(job.createdAt).toLocaleDateString()}
                </span>
              )}
            </p>
          </div>
        </header>

        {facts.length > 0 && (
          <dl className="grid grid-cols-2 gap-3">
            {facts.map(([Icon, label, value]) => (
              <div key={label} className="surface flex items-center gap-4 p-4 max-sm:flex-col max-sm:items-start max-sm:gap-2">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-soft text-lg text-brand-deep">
                  <Icon />
                </span>
                <div className="min-w-0">
                  <dt className="text-sm text-muted">{label}</dt>
                  <dd className="break-words font-bold">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        )}

        {job.description && (
          <section className="surface p-5 sm:p-7">
            <h3 className="section-title mb-4">About the job</h3>
            <p className="max-w-[75ch] whitespace-pre-line break-words leading-relaxed text-ink/80">
              {job.description}
            </p>
          </section>
        )}
      </div>

      <aside className="surface space-y-5 p-6 lg:sticky lg:top-28">
        <div>
          <p className="text-sm text-muted">Pay</p>
          <p className="break-words text-2xl font-black text-brand-deep">{job.pay || "Not listed"}</p>
        </div>
        <div className="border-t border-line pt-5">
          <h3 className="mb-3 text-base font-bold">How to apply</h3>
          {contact ? (
            <>
              <div className="flex items-center gap-3 rounded-2xl bg-canvas p-4">
                <contact.icon className="shrink-0 text-lg text-brand-deep" />
                <div className="min-w-0">
                  <p className="text-xs text-muted">{contact.label}</p>
                  <p className="break-all text-sm font-bold">{job.applicationTypeValue}</p>
                </div>
              </div>
              {!actions && (
                <div className="action-bar lg:mt-3">
                  <button type="button" onClick={copyContact} className="btn-primary w-full !py-3">
                    <FiCopy /> <span>Copy<span className="lg:hidden"> contact</span></span>
                  </button>
                </div>
              )}
            </>
          ) : (
            <p className="text-sm text-muted">No application contact was given for this job.</p>
          )}
        </div>
        {actions}
      </aside>
    </div>
  );
};

export default JobView;
