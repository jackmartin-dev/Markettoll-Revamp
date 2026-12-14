import React from "react";
import Avatar from "../chat-ui/Avatar";
import BackButton from "../ui/BackButton";

const ChatHeader = ({ selectedUser, onBackMobile }) => {
  const name = selectedUser?.user_name || selectedUser?.name || selectedUser?.lastMessage?.profileName || "";
  const order = selectedUser?.order_id || selectedUser?.orderId;
  const image = selectedUser?.image || selectedUser?.profileImage || selectedUser?.lastMessage?.profileImage;

  return (
    <div className="flex items-center gap-3 border-b border-line px-4 py-3 lg:px-6">
      {onBackMobile && <BackButton onClick={onBackMobile} className="lg:hidden" />}
      <Avatar src={image} name={name} className="h-11 w-11" />
      <div className="min-w-0">
        <h2 className="truncate font-bold leading-tight">{name}</h2>
        {order && <p className="text-xs font-medium text-brand-deep">Order #{order}</p>}
      </div>
    </div>
  );
};

export default ChatHeader;
