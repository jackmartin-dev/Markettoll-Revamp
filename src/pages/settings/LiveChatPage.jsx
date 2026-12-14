import React, { useContext, useEffect, useState } from "react";
import MessageList from "../../components/chat-ui/MessageList";
import Composer from "../../components/chat-ui/Composer";
import { toDate } from "../../components/chat-ui/time";
import { AuthContext } from "../../context/authContext";
import {
  addDoc,
  collection,
  db,
  doc,
  getDocs,
  onSnapshot,
  query,
  setDoc,
} from "../../firebase/firebase";
import { toast } from "react-toastify";
import axios from "axios";
import { BASE_URL } from "../../api/api";

const LiveChatPage = () => {
  const { user } = useContext(AuthContext);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [sending, setSending] = useState(false);
  const adminId = "6759530c2f12b98bc6a5c19b";
  const userId = user?._id;

  const sendNotification = async () => {
    const fcmTokenMarkettoll = JSON.parse(
      localStorage.getItem("fcmTokenMarkettoll")
    );
    if (!fcmTokenMarkettoll) {
      toast.error("FCM Token not found.");
      return;
    }
    try {
      await axios.post(
        `${BASE_URL}/users/customer-support-chat-message-notification/${adminId}`,
        {
          title: "chat Support Notification.",
          attachments: [{ url: "https://image.png", type: "png" }],
          body: message,
        },
        {
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );
    } catch (error) {
      console.log("chat support notifixation could not be sent.", error);
    }
  };

  const handleSendMessage = async () => {
    if (message.trim() === "") return;

    const chatId = `chat_${userId}_${adminId}`;
    const isFirstMsg = messages.length === 0;

    const messageData = {
      senderId: userId,
      text: message,
      timestamp: new Date().toISOString(),
    };

    setSending(true);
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
            name: user?.name,
            pic: user?.profileImage,
          },
          chatId,
          lastMessage: message,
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
              name: user?.name,
              pic: user?.profileImage,
            },
            chatId,
            lastMessage: automatedReplyText,
            timestamp: new Date().toISOString(),
          },
          { merge: true }
        );
      }

      sendNotification();
      setMessage("");
    } catch (error) {
      console.error("Error sending message: ", error);
    } finally {
      setSending(false);
    }
  };

  // Fetch messages and listen for real-time updates
  const fetchMessages = () => {
    const chatId = `chat_${userId}_${adminId}`;
    const messagesRef = collection(db, "Adminchats", chatId, "messages");

    const messagesQuery = query(messagesRef);

    // Real-time listener for messages
    return onSnapshot(messagesQuery, (querySnapshot) => {
      const messagesList = querySnapshot.docs.map((doc) => doc.data());
      // console.log(messagesList, "messageList");
      setMessages(messagesList); // Update state with new messages
      setLoaded(true);
    });
  };

  useEffect(() => {
    if (userId) {
      return fetchMessages(); // Start listening for messages once userId is available
    }
  }, [userId]);

  const thread = [...messages]
    .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
    .map((item) => ({
      id: item.timestamp,
      mine: item.senderId === userId,
      text: item.text,
      date: toDate(item.timestamp),
    }));

  return (
    <div className="flex h-[60vh] min-h-[420px] flex-col overflow-hidden rounded-3xl border border-line">
      <MessageList
        roomKey={userId}
        loading={Boolean(userId) && !loaded}
        messages={thread}
        empty={<p className="text-sm text-muted">Send a message and our team will reply here.</p>}
      />
      <Composer value={message} onChange={setMessage} onSend={handleSendMessage} sending={sending} placeholder="Message support" />
    </div>
  );
};

export default LiveChatPage;
