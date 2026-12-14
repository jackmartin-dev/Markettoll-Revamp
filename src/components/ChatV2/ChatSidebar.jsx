import React from "react";
import { FiMessageCircle, FiSearch } from "react-icons/fi";
import ChatUserCard from "./ChatUserCard";
import BackButton from "../ui/BackButton";

const ChatSidebar = ({ users = [], loading, selectedUser, onSelectUser, searchQuery, setSearchQuery, currentUserId }) => {
  const needle = searchQuery.trim().toLowerCase();
  const shown = needle
    ? users.filter((item) =>
        [item?.user_name, item?.name, item?.order_id, item?.orderId, item?.last_msg?.message]
          .some((field) => String(field || "").toLowerCase().includes(needle))
      )
    : users;

  return (
    <div className="flex h-full min-h-0 w-full flex-col">
      <div className="space-y-4 p-4">
        <div className="flex items-center gap-3">
          <BackButton className="max-lg:hidden" />
          <h1 className="text-2xl font-black tracking-tight">Chats</h1>
        </div>
        <label className="flex items-center gap-2 rounded-full border border-line bg-canvas/70 px-4 py-2.5 focus-within:border-brand focus-within:bg-white">
          <FiSearch className="text-muted" />
          <input
            type="search"
            aria-label="Search chats"
            placeholder="Search chats"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-sm outline-none"
          />
        </label>
      </div>

      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain px-2 pb-2">
        {loading ? (
          <div role="status" aria-label="Loading chats">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="flex items-center gap-3 p-3">
                <span className="shimmer h-12 w-12 shrink-0 rounded-full" />
                <span className="flex-1 space-y-2">
                  <span className="shimmer block h-3.5 w-1/2 rounded-full" />
                  <span className="shimmer block h-3 w-4/5 rounded-full" />
                </span>
              </div>
            ))}
          </div>
        ) : shown.length ? (
          shown.map((item, index) => (
            <ChatUserCard
              key={item?.id || item?._id || index}
              item={item}
              currentUserId={currentUserId}
              isSelected={Boolean(selectedUser?.id && selectedUser.id === item.id)}
              onSelect={() => onSelectUser(item)}
            />
          ))
        ) : (
          <div className="flex flex-col items-center gap-2 px-6 py-12 text-center text-sm text-muted">
            <FiMessageCircle className="text-3xl text-brand-deep" />
            {needle ? "No chats match your search." : "No chats yet. Conversations about your orders appear here."}
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatSidebar;
