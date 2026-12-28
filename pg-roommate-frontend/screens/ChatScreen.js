import React, { useEffect, useRef, useState } from "react";

import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    FlatList,
    StyleSheet,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { jwtDecode } from "jwt-decode";
import { io } from "socket.io-client";

const SOCKET_URL = "http://localhost:5000";

export default function ChatScreen({ route, navigation }) {
    const { roommate } = route.params || {};

    const receiverId =
        roommate?.receiverId ||
        (typeof roommate?.user === "object"
            ? roommate?.user?._id
            : roommate?.user) ||
        roommate?.userId;

    const [userId, setUserId] = useState("");
    const [messageText, setMessageText] = useState("");
    const [messages, setMessages] = useState([]);
    const [connected, setConnected] = useState(false);
    const [connecting, setConnecting] = useState(true);
    const [roommateOnline, setRoommateOnline] = useState(false);

    const socketRef = useRef(null);
    const flatListRef = useRef(null);

    useEffect(() => {
        let active = true;
        let socket;

        const connectChat = async () => {
            try {
                const token = await AsyncStorage.getItem("token");

                if (!token) {
                    if (!active) return;
                    setConnecting(false);
                    Alert.alert("Login required", "Please log in again.");
                    navigation.navigate("Login");
                    return;
                }

                const decoded = jwtDecode(token);
                const currentUserId = decoded.id;

                if (!currentUserId) {
                    if (!active) return;
                    setConnecting(false);
                    Alert.alert(
                        "Login error",
                        "Your user ID is missing. Please log in again."
                    );
                    return;
                }

                if (!receiverId) {
                    if (!active) return;
                    setConnecting(false);
                    Alert.alert(
                        "Chat unavailable",
                        "The roommate account ID is missing. Please check that the roommate profile is linked to a user account."
                    );
                    return;
                }

                if (String(currentUserId) === String(receiverId)) {
                    if (!active) return;
                    setConnecting(false);
                    Alert.alert(
                        "Chat unavailable",
                        "You cannot chat with your own account."
                    );
                    navigation.goBack();
                    return;
                }

                if (!active) return;

                setUserId(String(currentUserId));

                // Load previous messages
                try {
                    const response = await fetch(
                        `http://localhost:5000/api/messages/${receiverId}`,
                        {
                            method: "GET",
                            headers: {
                                Authorization: `Bearer ${token}`,
                                "Content-Type": "application/json",
                            },
                        }
                    );

                    const history = await response.json();

                    if (!response.ok) {
                        throw new Error(
                            history.message || "Failed to load chat history"
                        );
                    }

                    if (active) {
                        setMessages(history);
                    }
                } catch (error) {
                    console.error("CHAT HISTORY ERROR:", error.message);
                }

                socket = io(SOCKET_URL, {
                    transports: ["websocket", "polling"],
                    reconnection: true,
                    reconnectionAttempts: 5,
                    reconnectionDelay: 1000,
                });

                socketRef.current = socket;

                socket.on("connect", () => {
                    if (!active) return;

                    setConnected(true);
                    setConnecting(false);

                    socket.emit("joinRoom", String(currentUserId));
                    socket.emit("checkUserStatus", String(receiverId));

                    // Mark previously received messages as read
                    setMessages((previousMessages) => {
                        previousMessages.forEach((message) => {
                            const senderId = String(
                                typeof message.sender === "object"
                                    ? message.sender?._id
                                    : message.sender
                            );

                            if (
                                senderId === String(receiverId) &&
                                message.status !== "read"
                            ) {
                                socket.emit("readMessage", {
                                    messageId: message._id,
                                    readerId: String(currentUserId),
                                });
                            }
                        });

                        return previousMessages;
                    });
                });

                socket.on("connect_error", (error) => {
                    console.error("SOCKET CONNECTION ERROR:", error.message);

                    if (active) {
                        setConnected(false);
                        setConnecting(false);
                    }
                });

                socket.on("disconnect", () => {
                    if (active) {
                        setConnected(false);
                    }
                });
                // Listen for roommate online/offline status
                socket.on("userStatusChanged", ({ userId: changedUserId, isOnline }) => {
                    if (!active) return;

                    if (String(changedUserId) === String(receiverId)) {
                        setRoommateOnline(Boolean(isOnline));
                    }
                });

                socket.on("receiveMessage", (message) => {
                    if (!active || !message) return;

                    const senderId = String(
                        typeof message.sender === "object"
                            ? message.sender?._id
                            : message.sender
                    );

                    const messageReceiverId = String(
                        typeof message.receiver === "object"
                            ? message.receiver?._id
                            : message.receiver
                    );

                    const isThisConversation =
                        (senderId === String(currentUserId) &&
                            messageReceiverId === String(receiverId)) ||
                        (senderId === String(receiverId) &&
                            messageReceiverId === String(currentUserId));

                    if (!isThisConversation) return;

                    setMessages((previous) => {
                        if (
                            message._id &&
                            previous.some((item) => item._id === message._id)
                        ) {
                            return previous.map((item) =>
                                item._id === message._id ? message : item
                            );
                        }

                        return [...previous, message];
                    });

                    if (senderId === String(receiverId)) {
                        socket.emit("readMessage", {
                            messageId: message._id,
                            readerId: String(currentUserId),
                        });
                    }
                });

                socket.on("messageStatusUpdated", ({ messageId, status }) => {
                    if (!active || !messageId || !status) return;

                    setMessages((previous) =>
                        previous.map((item) =>
                            String(item._id) === String(messageId)
                                ? { ...item, status }
                                : item
                        )
                    );
                });
            } catch (error) {
                console.error("Chat initialization error:", error);

                if (active) {
                    setConnecting(false);
                    Alert.alert(
                        "Chat error",
                        error.message || "Unable to initialize chat."
                    );
                }
            }
        };

        connectChat();

        return () => {
            active = false;

            if (socket) {
                socket.removeAllListeners();
                socket.disconnect();
            }

            socketRef.current = null;
        };
    }, [receiverId, navigation]);

    // Send message
    const sendMessage = () => {
        const text = messageText.trim();

        if (!text) return;

        if (!receiverId) {
            Alert.alert(
                "Chat unavailable",
                "The recipient account ID is missing."
            );
            return;
        }

        if (!socketRef.current?.connected) {
            Alert.alert(
                "Not connected",
                "The chat server is not connected yet. Please wait and try again."
            );
            return;
        }

        const messageData = {
            sender: userId,
            receiver: String(receiverId),
            text,
        };

        socketRef.current.emit("sendMessage", messageData);
        setMessageText("");
    };

    // Date separator
    const getDateLabel = (date) => {
        const messageDate = new Date(date);
        const today = new Date();

        const yesterday = new Date();
        yesterday.setDate(today.getDate() - 1);

        const isSameDay = (d1, d2) =>
            d1.getDate() === d2.getDate() &&
            d1.getMonth() === d2.getMonth() &&
            d1.getFullYear() === d2.getFullYear();

        if (isSameDay(messageDate, today)) return "Today";
        if (isSameDay(messageDate, yesterday)) return "Yesterday";

        return messageDate.toLocaleDateString([], {
            day: "numeric",
            month: "long",
            year: "numeric",
        });
    };

    // Message bubble
    const renderMessage = ({ item }) => {
        const senderId = String(
            typeof item.sender === "object"
                ? item.sender?._id
                : item.sender
        );

        const isMine = senderId === String(userId);

        return (
            <View
                style={[
                    styles.messageBubble,
                    isMine ? styles.myMessage : styles.theirMessage,
                ]}
            >
                <Text
                    style={[
                        styles.messageText,
                        isMine
                            ? styles.myMessageText
                            : styles.theirMessageText,
                    ]}
                >
                    {item.text}
                </Text>

                <View style={styles.messageFooter}>
                    <Text
                        style={[
                            styles.timestamp,
                            isMine
                                ? styles.myTimestamp
                                : styles.theirTimestamp,
                        ]}
                    >
                        {item.createdAt
                            ? new Date(item.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                            })
                            : ""}
                    </Text>

                    {isMine && (
                        <Text
                            style={[
                                styles.messageStatus,
                                item.status === "read" && styles.readStatus,
                            ]}
                        >
                            {item.status === "sent"
                                ? "✓"
                                : item.status === "delivered" ||
                                    item.status === "read"
                                    ? "✓✓"
                                    : ""}
                        </Text>
                    )}
                </View>
            </View>
        );
    };

    return (
        <KeyboardAvoidingView
            style={styles.container}
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            keyboardVerticalOffset={90}
        >
            {/* Chat Header */}
            <View style={styles.header}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>
                        {roommate?.name?.charAt(0)?.toUpperCase() || "R"}
                    </Text>
                </View>

                <View style={styles.headerInfo}>
                    <Text style={styles.headerName}>
                        {roommate?.name || "Roommate"}
                    </Text>

                    <View style={styles.statusRow}>
    <View
        style={[
            styles.statusDot,
            roommateOnline
                ? styles.connectedDot
                : styles.disconnectedDot,
        ]}
    />

    <Text style={styles.connection}>
        {connecting
            ? "Connecting..."
            : roommateOnline
                ? "Online"
                : "Offline"}
    </Text>
</View>
                </View>
            </View>

            {/* Messages */}
            <FlatList
                ref={flatListRef}
                data={messages}
                renderItem={({ item, index }) => {
                    const currentDate = new Date(
                        item.createdAt
                    ).toDateString();

                    const previousDate =
                        index > 0
                            ? new Date(
                                messages[index - 1].createdAt
                            ).toDateString()
                            : null;

                    return (
                        <>
                            {currentDate !== previousDate && (
                                <View style={styles.dateSeparator}>
                                    <Text style={styles.dateSeparatorText}>
                                        {getDateLabel(item.createdAt)}
                                    </Text>
                                </View>
                            )}

                            {renderMessage({ item })}
                        </>
                    );
                }}
                keyExtractor={(item, index) =>
                    String(
                        item._id ||
                        `${item.createdAt || "message"}-${index}`
                    )
                }
                contentContainerStyle={styles.messageList}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>
                        {connecting
                            ? "Connecting to your conversation..."
                            : connected
                                ? "No messages yet. Say hello!"
                                : "Waiting for chat connection..."}
                    </Text>
                }
                onContentSizeChange={() =>
                    flatListRef.current?.scrollToEnd({ animated: true })
                }
            />

            {/* Message Input */}
            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    placeholder="Write a message..."
                    placeholderTextColor="#929A91"
                    value={messageText}
                    onChangeText={setMessageText}
                    multiline
                    maxLength={2000}
                />

                <TouchableOpacity
                    style={[
                        styles.sendButton,
                        (!connected || !messageText.trim()) &&
                        styles.disabledButton,
                    ]}
                    onPress={sendMessage}
                    disabled={!connected || !messageText.trim()}
                    activeOpacity={0.8}
                >
                    <Text style={styles.sendText}>➤</Text>
                </TouchableOpacity>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#F5F3EC",
    },

    header: {
        backgroundColor: "#294C3B",
        paddingHorizontal: 18,
        paddingVertical: 15,
        flexDirection: "row",
        alignItems: "center",
        elevation: 4,
    },

    avatar: {
        width: 46,
        height: 46,
        borderRadius: 23,
        backgroundColor: "#E3EADF",
        alignItems: "center",
        justifyContent: "center",
        marginRight: 12,
    },

    avatarText: {
        fontSize: 21,
        fontWeight: "bold",
        color: "#294C3B",
    },

    headerInfo: {
        flex: 1,
    },

    headerName: {
        color: "#FFFFFF",
        fontSize: 18,
        fontWeight: "bold",
    },

    statusRow: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 5,
    },

    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 7,
    },

    connectedDot: {
        backgroundColor: "#83D6A0",
    },

    disconnectedDot: {
        backgroundColor: "#E9A09A",
    },

    connection: {
        color: "#DCE7DC",
        fontSize: 12,
    },

    messageList: {
        padding: 15,
        flexGrow: 1,
        justifyContent: "flex-end",
    },

    emptyText: {
        textAlign: "center",
        color: "#858B82",
        marginVertical: 20,
        fontSize: 14,
    },

    messageBubble: {
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 17,
        marginBottom: 10,
        maxWidth: "82%",
    },

    myMessage: {
        backgroundColor: "#294C3B",
        alignSelf: "flex-end",
        borderBottomRightRadius: 5,
    },

    theirMessage: {
        backgroundColor: "#FFFFFF",
        alignSelf: "flex-start",
        borderBottomLeftRadius: 5,
        borderWidth: 1,
        borderColor: "#ECEDE6",
    },

    messageText: {
        fontSize: 15,
        lineHeight: 22,
    },

    myMessageText: {
        color: "#FFFFFF",
    },

    theirMessageText: {
        color: "#303B32",
    },

    messageFooter: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-end",
        marginTop: 5,
    },

    timestamp: {
        fontSize: 10,
    },

    myTimestamp: {
        color: "#D5E2D6",
    },

    theirTimestamp: {
        color: "#92978F",
    },

    messageStatus: {
        fontSize: 12,
        color: "#D5E2D6",
        marginLeft: 5,
        fontWeight: "bold",
    },

    readStatus: {
        color: "#8BD6F0",
    },

    inputContainer: {
        flexDirection: "row",
        alignItems: "flex-end",
        paddingHorizontal: 12,
        paddingVertical: 11,
        backgroundColor: "#FFFFFF",
        borderTopWidth: 1,
        borderTopColor: "#E9EAE3",
    },

    input: {
        flex: 1,
        backgroundColor: "#F5F5F0",
        borderRadius: 22,
        paddingHorizontal: 16,
        paddingVertical: 11,
        maxHeight: 100,
        fontSize: 15,
        color: "#303B32",
        borderWidth: 1,
        borderColor: "#E8EAE2",
    },

    sendButton: {
        width: 45,
        height: 45,
        borderRadius: 23,
        backgroundColor: "#294C3B",
        alignItems: "center",
        justifyContent: "center",
        marginLeft: 9,
    },

    disabledButton: {
        opacity: 0.45,
    },

    sendText: {
        color: "#FFFFFF",
        fontSize: 20,
        fontWeight: "bold",
    },

    dateSeparator: {
        alignSelf: "center",
        backgroundColor: "#E6E9DF",
        paddingVertical: 6,
        paddingHorizontal: 15,
        borderRadius: 15,
        marginVertical: 13,
    },

    dateSeparatorText: {
        fontSize: 11,
        color: "#536352",
        fontWeight: "600",
    },
});
