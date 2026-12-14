import React from "react";
import Avatar from "../chat-ui/Avatar";
import { dayLabel, toDate, clock } from "../chat-ui/time";

const ChatUserCard = ({ item, isSelected, onSelect, currentUserId }) => {
  const name = item?.user_name || item?.name || "User";
  const image = item?.image || item?.profileImage || item?.lastMessage?.profileImage;
  const order = item?.order_id || item?.orderId;
  const lastMsg = item?.last_msg?.message || item?.last_msg?.content || item?.lastMessageText || "";
  const seenBy = item?.last_msg?.seen_by;
  const isUnread = Boolean(currentUserId && Array.isArray(seenBy) && !seenBy.includes(currentUserId));
  const date = toDate(item?.last_msg?.created_at || item?.created_at || item?.createdAt);
  const when = dayLabel(date) === "Today" ? clock(date) : dayLabel(date);

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={isSelected || undefined}
      className={`flex w-full items-center gap-3 rounded-3xl p-3 text-left transition ${
        isSelected ? "bg-brand-soft" : "hover:bg-canvas"
      }`}
    >
      <Avatar src={image} name={name} />
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline justify-between gap-2">
          <span className="truncate text-sm font-bold text-ink">{name}</span>
          <span className={`shrink-0 text-[11px] ${isUnread ? "font-bold text-brand-deep" : "text-muted"}`}>{when}</span>
        </span>
        {order && <span className="block truncate text-[11px] font-medium text-brand-deep">Order #{order}</span>}
        <span className="flex items-center justify-between gap-2">
          <span className={`truncate text-xs ${isUnread ? "font-bold text-ink" : "text-muted"}`}>{lastMsg}</span>
          {isUnread && <span aria-label="Unread" className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand" />}
        </span>
      </span>
    </button>
  );
};

export default ChatUserCard;
