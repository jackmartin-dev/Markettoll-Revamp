import { useEffect, useRef, useState } from "react";
import EmojiPicker from "emoji-picker-react";
import { FiImage, FiSmile } from "react-icons/fi";
import { IoSend } from "react-icons/io5";
import { CgSpinner } from "react-icons/cg";

const tool =
  "grid h-10 w-10 shrink-0 place-items-center rounded-full text-xl text-muted transition hover:bg-brand-soft hover:text-brand-deep disabled:opacity-50";

/** Message box: emoji, optional photo attachment and send. */
const Composer = ({ value, onChange, onSend, onAttach, disabled, sending, placeholder = "Write a message" }) => {
  const [emoji, setEmoji] = useState(false);
  const [uploading, setUploading] = useState(false);
  const file = useRef(null);
  const root = useRef(null);

  useEffect(() => {
    if (!emoji) return;
    const close = (event) => {
      if (event.key === "Escape" || (event.type === "mousedown" && !root.current?.contains(event.target))) {
        setEmoji(false);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [emoji]);

  const submit = (event) => {
    event.preventDefault();
    if (!value.trim() || disabled || sending) return;
    setEmoji(false);
    onSend();
  };

  const attach = async (event) => {
    const files = event.target.files;
    if (!files?.length) return;
    try {
      setUploading(true);
      await onAttach(files);
    } catch (error) {
      console.error("Error uploading image:", error);
    } finally {
      setUploading(false);
      if (file.current) file.current.value = "";
    }
  };

  return (
    <div ref={root} className="relative border-t border-line bg-white p-3 lg:px-6 lg:py-4">
      {emoji && (
        <div className="enter absolute bottom-full left-4 z-30 mb-2 overflow-hidden rounded-3xl shadow-float">
          <EmojiPicker onEmojiClick={(data) => onChange(value + data.emoji)} width={320} height={360} />
        </div>
      )}
      <form
        onSubmit={submit}
        className="flex items-center gap-1 rounded-full border border-line bg-canvas/70 p-1.5 transition focus-within:border-brand focus-within:bg-white focus-within:ring-4 focus-within:ring-brand/15"
      >
        <button type="button" aria-label="Emoji" aria-expanded={emoji} onClick={() => setEmoji(!emoji)} className={tool}>
          <FiSmile />
        </button>
        {onAttach && (
          <>
            <input ref={file} type="file" accept="image/*" multiple onChange={attach} className="hidden" />
            <button type="button" aria-label="Attach photo" disabled={disabled || uploading} onClick={() => file.current?.click()} className={tool}>
              {uploading ? <CgSpinner className="animate-spin" /> : <FiImage />}
            </button>
          </>
        )}
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          aria-label="Message"
          placeholder={uploading ? "Uploading photo…" : placeholder}
          disabled={disabled || uploading}
          className="min-w-0 flex-1 bg-transparent px-2 text-sm outline-none placeholder:text-muted/70"
        />
        <button
          type="submit"
          aria-label="Send"
          disabled={!value.trim() || disabled || sending || uploading}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-deep text-white transition active:scale-95 disabled:opacity-40"
        >
          <IoSend className="ml-0.5" />
        </button>
      </form>
    </div>
  );
};

export default Composer;
