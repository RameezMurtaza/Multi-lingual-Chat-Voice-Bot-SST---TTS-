import * as Speech from "expo-speech";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { sendToOpenAI } from "../utils/openai";


export default function ChatScreen() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState("en");
  const [loading, setLoading] = useState(false);
  const [pulse, setPulse] = useState(false);

  // pulse for loading send button
  useEffect(() => {
    if (loading) {
      const id = setInterval(() => setPulse((p) => !p), 600);
      return () => clearInterval(id);
    }
  }, [loading]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = { role: "user", text: input, lang: language };
    setMessages((p) => [...p, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const reply = await sendToOpenAI(input, language);
      setMessages((p) => [...p, { role: "bot", text: reply, lang: language }]);
    } catch (e) {
      setMessages((p) => [
        ...p,
        { role: "bot", text: "Warning: Something went wrong.", lang: language },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const speak = (txt, lng) => {
    Speech.speak(txt, {
      language: lng === "ur" ? "ur-PK" : "en-US",
      rate: 0.9,
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* ---------- HEADER ---------- */}
        <View style={styles.header}>
          <Text style={styles.title}>AI Chatbot</Text>

          <TouchableOpacity
            style={styles.langToggle}
            onPress={() => setLanguage((l) => (l === "en" ? "ur" : "en"))}
          >
            <Text style={styles.langIcon}>
              {language === "en" ? "اردو" : "EN"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* ---------- MESSAGES ---------- */}
        <FlatList
          data={messages}
          keyExtractor={(_, i) => i.toString()}
          contentContainerStyle={styles.chatList}
          renderItem={({ item }) => (
            <View
              style={[
                styles.bubble,
                item.role === "user" ? styles.user : styles.bot,
              ]}
            >
              <Text style={styles.bubbleText}>{item.text}</Text>

              {item.role === "bot" && (
                <TouchableOpacity
                  style={styles.speaker}
                  onPress={() => speak(item.text, item.lang)}
                >
                  <Text style={styles.speakerIcon}>Speaker</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        />

        {/* ---------- INPUT CARD ---------- */}
        <View style={styles.inputCard}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder={
              language === "en" ? "Your message…" : "آپ کا پیغام…"
            }
            placeholderTextColor="#666"
            style={styles.textInput}
            multiline
          />

          <TouchableOpacity
            onPress={handleSend}
            disabled={loading}
            style={[
              styles.sendBtn,
              loading && styles.sendBtnLoading,
              pulse && styles.sendPulse,
            ]}
          >
            {loading ? (
              <ActivityIndicator color="#000" />
            ) : (
              <Text style={styles.sendTxt}>Send</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/* ------------------------------------------------- STYLES ------------------------------------------------- */
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0A0A0A", // matches container
  },
  container: { flex: 1, backgroundColor: "#0A0A0A" },

  /* Header */
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 18,
    backgroundColor: "#111",
    borderBottomWidth: 1,
    borderColor: "#222",
    // extra top padding so status bar is visible
    paddingTop: Platform.OS === "android" ? 12 : 0,
  },
  title: {
    fontSize: 23,
    fontWeight: "700",
    color: "#FFD700",
    textShadowColor: "rgba(255,215,0,0.5)",
    textShadowRadius: 6,
  },
  langToggle: {
    backgroundColor: "#222",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#444",
  },
  langIcon: { color: "#FFEA80", fontWeight: "600", fontSize: 13 },

  /* Chat list */
  chatList: { padding: 12, flexGrow: 1 },

  bubble: {
    marginVertical: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    maxWidth: "78%",
    borderRadius: 18,
    flexDirection: "row",
    alignItems: "flex-end",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  user: {
    alignSelf: "flex-end",
    backgroundColor: "#1E2A44",
    borderTopRightRadius: 4,
    borderWidth: 1,
    borderColor: "#2A3A5A",
  },
  bot: {
    alignSelf: "flex-start",
    backgroundColor: "#1A1A1A",
    borderTopLeftRadius: 4,
    borderWidth: 1,
    borderColor: "#333",
  },
  bubbleText: { flex: 1, color: "#E0E0E0", fontSize: 16, lineHeight: 22 },
  speaker: {
    marginLeft: 8,
    backgroundColor: "rgba(255,215,0,0.15)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FFD700",
  },
  speakerIcon: {
    color: "#FFD700",
    fontSize: 13,
    fontWeight: "600",
  },

  /* Input Card */
  inputCard: {
    marginHorizontal: 12,
    marginBottom: 12,           // lifts it from the bottom
    marginTop: 8,
    backgroundColor: "#111",
    borderRadius: 20,
    padding: 2,
    flexDirection: "row",
    alignItems: "flex-end",
    borderWidth: 1,
    borderColor: "#222",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 6,
  },
  textInput: {
    flex: 1,
    color: "#FFF",
    fontSize: 16,
    maxHeight: 100,
    paddingTop: 8,
    paddingHorizontal: 12,
  },

  /* Send button – square-ish */
  sendBtn: {
    // marginLeft: 10,
    backgroundColor: "#FFD700",
    width: 56,
    height: 56,
    borderRadius: 12,               // <-- square with rounded corners
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#FFD700",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 12,
    elevation: 10,
  },
  sendBtnLoading: { opacity: 0.7 },
  sendPulse: { shadowRadius: 18, shadowOpacity: 1 },
  sendTxt: { color: "#000", fontWeight: "700", fontSize: 15 },
});