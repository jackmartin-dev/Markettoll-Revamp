import Hero from "../ui/Hero";
import AccountShell from "../Global/AccountShell";
import { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  FiCamera,
  FiMail,
  FiPhone,
  FiUser,
} from "react-icons/fi";
import { AuthContext } from "../../context/authContext";
import { BASE_URL } from "../../api/api";
import ButtonLoader from "../Global/ButtonLoader";
import UpdatePhoneNumberModal from "./UpdatePhoneNumberModal";
import Modal from "../ui/Modal";
import AccountMenu from "./AccountMenu";

const PersonalInfo = () => {
  const { user, userProfile } = useContext(AuthContext);
  const [openNameModal, setOpenNameModal] = useState(false);
  const [openPhoneModal, setOpenPhoneModal] = useState(false);
  const [openImageModal, setOpenImageModal] = useState(false);

  if (!userProfile) return <ProfileSkeleton />;

  const isInfluencer = user?.role === "influencer";
  const details = [
    [FiUser, "Name", userProfile.name, () => setOpenNameModal(true)],
    [FiMail, "Email", userProfile.email?.value],
    [FiPhone, "Phone number", userProfile.phoneNumber?.value, () => setOpenPhoneModal(true)],
  ];

  return (
    <>
      <Hero title="My profile">
        <div className="mt-4 flex flex-col items-center gap-3 text-center lg:flex-row lg:gap-6 lg:text-left">
          <div className="relative">
            <img
              src={userProfile.profileImage || "/upload-profile-image-icon.png"}
              alt=""
              className="h-28 w-28 rounded-full border-4 border-white/80 bg-white object-cover shadow-float lg:h-32 lg:w-32"
            />
            <button
              type="button"
              onClick={() => setOpenImageModal(true)}
              aria-label="Change photo"
              className="absolute bottom-1 right-0 grid h-10 w-10 place-items-center rounded-full border-2 border-white bg-brand-deep text-white transition hover:brightness-125"
            >
              <FiCamera />
            </button>
          </div>
          <div className="min-w-0 lg:flex-1">
            <h2 className="break-words text-2xl font-black tracking-tight lg:text-3xl">{userProfile.name}</h2>
            <p className="break-all text-sm text-white/75">{userProfile.email?.value}</p>
          </div>
          {!isInfluencer && userProfile._id && (
            <Link to={`/seller-profile/${userProfile._id}`} className="btn border border-white/30 bg-white/15 text-white hover:bg-white hover:text-brand-deep">
              View public profile
            </Link>
          )}
        </div>
      </Hero>

      <div className="page-sheet">
        <AccountShell>
      <div className="shell py-4 lg:py-6">
      <div className="grid max-w-3xl items-start gap-5">
        <section className="surface p-5">
          <h2 className="mb-2 text-lg font-bold tracking-tight">Personal details</h2>
          <ul className="divide-y divide-line">
            {details.map(([Icon, label, value, onEdit]) => (
              <li key={label} className="flex items-center gap-4 py-3.5">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-soft text-lg text-brand-deep">
                  <Icon />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted">{label}</p>
                  <p className="truncate font-bold">{value || <span className="text-muted">Not added</span>}</p>
                </div>
                {onEdit && (
                  <button type="button" onClick={onEdit} className="btn-secondary !py-2">
                    {value ? "Edit" : "Add"}
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>

        <div className="lg:hidden">
          <AccountMenu />
        </div>
      </div>

      </div>
        </AccountShell>
      </div>

      <UpdateNameModal open={openNameModal} onClose={() => setOpenNameModal(false)} />
      <UpdatePhoneNumberModal openPhoneModal={openPhoneModal} onclick={() => setOpenPhoneModal(false)} />
      <UpdateProfileImage open={openImageModal} onClose={() => setOpenImageModal(false)} />
    </>
  );
};

export default PersonalInfo;

const ProfileSkeleton = () => (
  <div className="space-y-5" role="status" aria-label="Loading">
    <span className="shimmer block h-52 rounded-3xl" />
    <div className="grid gap-5 lg:grid-cols-2">
      <span className="shimmer block h-64 rounded-3xl" />
      <span className="shimmer block h-64 rounded-3xl" />
    </div>
  </div>
);

const UpdateNameModal = ({ open, onClose }) => {
  const { user, userProfile, fetchUserProfile } = useContext(AuthContext);
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) setName(userProfile?.name || "");
  }, [open]);

  const save = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.put(
        `${BASE_URL}/users/name`,
        { name },
        { headers: { Authorization: `Bearer ${user?.token}`, "Content-Type": "application/json" } }
      );
      fetchUserProfile();
      toast.success("Name updated");
      onClose();
    } catch (error) {
      console.log("update name error >>>>", error);
      toast.error(error?.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Edit your name" className="max-w-md">
      <form onSubmit={save}>
        <label className="block text-sm font-bold">
          Name
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="field mt-1.5 font-normal" />
        </label>
        <button type="submit" disabled={loading || !name.trim()} className="btn-primary mt-4 w-full !py-3">
          {loading ? <ButtonLoader /> : "Save name"}
        </button>
      </form>
    </Modal>
  );
};

const UpdateProfileImage = ({ open, onClose }) => {
  const { user, userProfile, fetchUserProfile } = useContext(AuthContext);
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) setImage(null);
  }, [open]);

  useEffect(() => {
    if (!image) return setPreview("");
    const url = URL.createObjectURL(image);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [image]);

  const save = async () => {
    setLoading(true);
    const formData = new FormData();
    formData.append("profileImage", image);
    try {
      const res = await axios.put(`${BASE_URL}/users/profile-image`, formData, {
        headers: { Authorization: `Bearer ${user?.token}` },
      });
      if (res?.data?.success) {
        fetchUserProfile();
        toast.success(res?.data?.message);
        onClose();
      }
    } catch (error) {
      console.log("update image error >>>>", error);
      toast.error(error?.response?.data?.message || "Something went wrong");
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Change your photo" className="max-w-sm">
      <label className="group mx-auto block w-fit cursor-pointer text-center">
        <img
          src={preview || userProfile?.profileImage || "/upload-profile-image-icon.png"}
          alt=""
          className="mx-auto h-40 w-40 rounded-full border-2 border-dashed border-line bg-canvas object-cover p-1 transition group-hover:border-brand"
        />
        <span className="mt-2 block text-sm font-bold text-brand-deep">Choose a photo</span>
        <input type="file" accept="image/*" className="sr-only" onChange={(e) => setImage(e.target.files[0] || null)} />
      </label>
      <button type="button" onClick={save} disabled={!image || loading} className="btn-primary mt-4 w-full !py-3">
        {loading ? <ButtonLoader /> : "Save photo"}
      </button>
    </Modal>
  );
};
