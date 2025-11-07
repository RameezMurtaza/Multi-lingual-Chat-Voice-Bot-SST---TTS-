import { StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ChatScreen from "../screens/ChatScreen";

export default function Index() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <StatusBar barStyle="dark-content" />
      <ChatScreen />
    </SafeAreaView>
  );
}
