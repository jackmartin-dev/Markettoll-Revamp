import React from "react";
import { FiMessageCircle } from "react-icons/fi";
import ChatHeader from "./ChatHeader";
import ChatMessages from "./ChatMessages";
import ChatInput from "./ChatInput";

const ChatWindow = ({ selectedUser, loading, messages = [], onSendMessage, onSendImage, onBackMobile, currentUserId }) => {
  if (!selectedUser) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center bg-canvas/60 p-8 text-center">
        {loading ? (
          <span className="loader-track" role="status" aria-label="Loading" />
        ) : (
          <>
            <FiMessageCircle className="text-5xl text-brand-deep" />
            <p className="mt-4 text-lg font-bold">Your messages</p>
            <p className="text-sm text-muted">Pick a conversation to read it here.</p>
          </>
        )}
      </div>
    );
  }

  const roomKey = selectedUser.id || selectedUser._id;

  return (
    <div className="flex h-full w-full flex-col">
      <ChatHeader selectedUser={selectedUser} onBackMobile={onBackMobile} />
      <ChatMessages roomKey={roomKey} loading={loading} messages={messages} currentUserId={currentUserId} />
      {/* Keyed so a half-typed message never follows you into another chat. */}
      <ChatInput key={roomKey} onSendMessage={onSendMessage} onSendImage={onSendImage} disabled={loading} />
    </div>
  );
};

export default ChatWindow;
