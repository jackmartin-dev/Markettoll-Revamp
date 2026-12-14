import React from "react";
import { FiMessageCircle } from "react-icons/fi";
import MessageList from "../chat-ui/MessageList";
import { toDate } from "../chat-ui/time";

const isImage = (msg) =>
  msg.contentType === "image" ||
  (typeof msg.message === "string" &&
    msg.message.startsWith("http") &&
    (/\.(jpeg|jpg|gif|png|webp)/i.test(msg.message) ||
      msg.message.includes("/user/") ||
      msg.message.includes("upload")));

const ChatMessages = ({ roomKey, loading, messages = [], currentUserId }) => (
  <MessageList
    roomKey={roomKey}
    loading={loading}
    messages={messages.map((msg) => ({
      id: msg.id,
      mine: currentUserId ? (msg.sender_id || msg.senderId) === currentUserId : Boolean(msg.isSent),
      text: msg.message,
      image: isImage(msg) ? msg.message : null,
      date: toDate(msg.created_at || msg.createdAt || msg.timestamp),
    }))}
    empty={
      <>
        <FiMessageCircle className="text-4xl text-brand-deep" />
        <p className="mt-3 font-bold">No messages yet</p>
        <p className="text-sm text-muted">Send the first one below.</p>
      </>
    }
  />
);

export default ChatMessages;
