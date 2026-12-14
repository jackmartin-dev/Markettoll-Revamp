import React, { useContext, useEffect, useState } from "react";
import { AuthContext } from "../../context/authContext";
import {
  addDoc,
  collection,
  db,
  doc,
  onSnapshot,
  query,
  setDoc,
} from "../../firebase/firebase";
import { MdSupportAgent } from "react-icons/md";
import BackButton from "../../components/ui/BackButton";
import MessageList from "../../components/chat-ui/MessageList";
import Composer from "../../components/chat-ui/Composer";
import { toDate } from "../../components/chat-ui/time";
import axios from "axios";
import { BASE_URL } from "../../api/api";
import { toast } from "react-toastify";

const ChatPage = () => {
  const { user } = useContext(AuthContext);
  const userId = user?._id;
  const adminId = "67a2643f5892074cacec9d27";
  const chatId = userId ? `chat_${userId}_${adminId}` : null;

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [isSending, setIsSending] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Send Push Notification to Admin
  const sendNotification = async (msgText) => {
    const fcmTokenMarkettoll = JSON.parse(
      localStorage.getItem("fcmTokenMarkettoll")
    );
    try {
      await axios.post(
        `${BASE_URL}/users/customer-support-chat-message-notification/${adminId}`,
        {
          title: "Chat Support Notification",
          attachments: [{ url: "https://image.png", type: "png" }],
          body: msgText,
        },
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
    } catch (error) {
      console.log("Chat support notification could not be sent:", error);
    }
  };

  // Real-time message listener
  useEffect(() => {
    if (!chatId) return;

    const messagesRef = collection(db, "Adminchats", chatId, "messages");
    const messagesQuery = query(messagesRef);

    const unsubscribe = onSnapshot(
      messagesQuery,
      (querySnapshot) => {
        const messagesList = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setMessages(messagesList);
        setLoaded(true);
      },
      (error) => {
        console.error("Error fetching messages: ", error);
        setLoaded(true);
      }
    );

    return () => unsubscribe();
  }, [chatId]);

  // Send Message Handler
  const handleSendMessage = async (e) => {
    if (e) e.preventDefault();
    if (message.trim() === "" || !chatId || isSending) return;

    const currentMsg = message.trim();
    setIsSending(true);
    setMessage("");

    const isFirstMsg = messages.length === 0;

    const messageData = {
      senderId: userId,
      text: currentMsg,
      timestamp: new Date().toISOString(),
    };

    try {
      const messagesRef = collection(db, "Adminchats", chatId, "messages");
      await addDoc(messagesRef, messageData);

      if (isFirstMsg) {
        await setDoc(
          doc(db, "Adminchats", chatId),
          {
            isautomatedmsg: true,
          },
          { merge: true }
        );
      }

      await setDoc(
        doc(db, "userChats", userId),
        {
          user: {
            name: user?.name || user?.userName || "User",
            pic: user?.profileImage || "",
          },
          chatId: chatId,
          lastMessage: currentMsg,
          timestamp: new Date().toISOString(),
        },
        { merge: true }
      );

      if (isFirstMsg) {
        const automatedReplyText =
          "Thank you for contacting the MarketToll Support Team. We have received your message, and one of our team members will reach out to you shortly to assist you. We appreciate your patience and look forward to helping you.";

        await addDoc(messagesRef, {
          senderId: adminId,
          text: automatedReplyText,
          timestamp: new Date().toISOString(),
        });

        await setDoc(
          doc(db, "userChats", userId),
          {
            user: {
              name: user?.name || user?.userName || "User",
              pic: user?.profileImage || "",
            },
            chatId: chatId,
            lastMessage: automatedReplyText,
            timestamp: new Date().toISOString(),
          },
          { merge: true }
        );
      }

      sendNotification(currentMsg);
    } catch (error) {
      console.error("Error sending message: ", error);
      toast.error(error?.response?.data?.message || "Failed to send message");
    } finally {
      setIsSending(false);
    }
  };

  const thread = [...messages]
    .sort((a, b) => new Date(a.timestamp || 0) - new Date(b.timestamp || 0))
    .map((item) => ({
      id: item.id,
      mine: item.senderId === userId,
      text: item.text || item.content,
      date: toDate(item.timestamp),
    }));

  return (
    <div className="shell h-dvh max-lg:!px-0 lg:h-[calc(100dvh-80px)] lg:py-5">
      <div className="surface mx-auto flex h-full max-w-4xl flex-col overflow-hidden max-lg:!rounded-none max-lg:!border-0">
        <header className="flex items-center gap-3 border-b border-line px-4 py-3 lg:px-6">
          <BackButton />
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand to-brand-deep text-2xl text-white">
            <MdSupportAgent />
          </span>
          <div>
            <h1 className="font-bold leading-tight">Markettoll Support</h1>
            <p className="flex items-center gap-1.5 text-xs font-medium text-emerald-600">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Online
            </p>
          </div>
        </header>
        <MessageList
          roomKey={chatId}
          loading={Boolean(chatId) && !loaded}
          messages={thread}
          empty={
            <>
              <MdSupportAgent className="text-5xl text-brand-deep" />
              <p className="mt-3 font-bold">How can we help?</p>
              <p className="max-w-xs text-sm text-muted">Ask about your account, listings or payments.</p>
            </>
          }
        />
        <Composer
          value={message}
          onChange={setMessage}
          onSend={handleSendMessage}
          sending={isSending}
          disabled={!loaded}
          placeholder="Message support"
        />
      </div>
    </div>
  );
};

export default ChatPage;
