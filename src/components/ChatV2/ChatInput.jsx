import React, { useState } from "react";
import Composer from "../chat-ui/Composer";

const ChatInput = ({ onSendMessage, onSendImage, disabled }) => {
  const [message, setMessage] = useState("");

  return (
    <Composer
      value={message}
      onChange={setMessage}
      onSend={() => {
        onSendMessage(message);
        setMessage("");
      }}
      onAttach={onSendImage}
      disabled={disabled}
    />
  );
};

export default ChatInput;
