import React, { useState, useContext, useRef, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Keyboard,
  Alert,
  Dimensions,
  Animated,
  LayoutAnimation,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-community/async-storage";
import KeyboardSpacer from "react-native-keyboard-spacer";

import AppContext from "../components/AppContext";
import FocusAwareStatusBar from "../components/FocusAwareStatusBar";
import InputBar from "../components/InputBar";
import MessageBubble from "../components/MessageBubble";
import {
  getStatusBarHeight,
  getBottomSpace,
} from "react-native-iphone-screen-helper";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import axios from "axios";
import {
  getRandomInt,
  CHATGPT_API_KEY,
  MESSAGES_LOAD_AMOUNT,
  CHATGPT_ONLY_HADITH,
  AUTOSUGGEST_QUESTION,
  checkExplainMoreSentence,
  HADITH_CHAT_AUTOSTEP,
} from "../utils";

const { width, height } = Dimensions.get("window");

function ExplainHadithChat({ startQuestion, hadith, onCloseBottomSheet }) {
  const navigation = useNavigation();
  const globalStore = useContext(AppContext);

  const [triggerRender, setTriggerRender] = useState(false);

  const [chatStatus, setChatStatus] = useState(HADITH_CHAT_AUTOSTEP.Explain);
  const [chatAvailable, setChatAvailable] = useState(false);

  const autoQuestions = useRef([]);

  const [stateUpdated, setStateUpdated] = useState(false);

  const [chatHistory, setChatHistory] = useState([]);

  const [isMounted, setMounted] = useState(false);
  const scrollViewRef = useRef();
  const inputBarRef = useRef();

  const [refreshing, setRefreshing] = useState(false);
  const [nHistoryIdx, setHistoryIdx] = useState(0);

  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const [inputBarText, setInputBarText] = useState("");
  //const [messages, setMessages] = useState([]);
  const messages = useRef([]);

  const [callingBot, setCallingBot] = useState(false);

  const botResponses = useRef([]);
  const [botResponseIdx, setBotResponseIdx] = useState(0);

  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      "keyboardDidShow",
      keyboardDidShow
    );
    const keyboardDidHideListener = Keyboard.addListener(
      "keyboardDidHide",
      keyboardDidHide
    );

    setMounted(true);
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

    return () => {
      setMounted(false);

      keyboardDidShowListener.remove();
      keyboardDidHideListener.remove();
    };
  }, []);

  useEffect(() => {
    if (!isMounted) {
      return;
    }

    const fetchChatHistory = async () => {
      const value = await AsyncStorage.getItem(
        `@chathistory_${hadith.bid}_${hadith.book}_${hadith.number}`
      );
      const arrayData = JSON.parse(value);
      if (arrayData) {
        setChatHistory(arrayData);

        let startIdx =
          arrayData.length - (nHistoryIdx + 1) * MESSAGES_LOAD_AMOUNT;
        let endIdx = arrayData.length;
        let currentMessages = arrayData.slice(
          startIdx < 0 ? 0 : startIdx,
          endIdx
        );
        messages.current = [...currentMessages];

        setHistoryIdx(nHistoryIdx + 1);
      }

      setStateUpdated(true);
    };

    fetchChatHistory();
  }, [isMounted]);

  useEffect(() => {
    if (stateUpdated) {
      setTimeout(
        () => sendMessage(startQuestion, HADITH_CHAT_AUTOSTEP.Explain),
        300
      );
    }
  }, [stateUpdated]);

  const goScrollToEnd = (bAnimated = true) => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: bAnimated });
    }
  };

  const updateChatHistory = async (newMessages) => {
    let newMessageHistory = [...chatHistory, ...newMessages];
    newMessageHistory = newMessageHistory.filter(
      (item) => item.content != AUTOSUGGEST_QUESTION
    );
    newMessageHistory = newMessageHistory.filter(
      (item) => item.role != "autoquestions"
    );

    setChatHistory(newMessageHistory);
    AsyncStorage.setItem(
      `@chathistory_${hadith.bid}_${hadith.book}_${hadith.number}`,
      JSON.stringify(newMessageHistory)
    );
  };

  const keyboardDidShow = (e) => {
    setKeyboardVisible(true);
    goScrollToEnd();
  };

  const keyboardDidHide = (e) => {
    setKeyboardVisible(false);
    goScrollToEnd();
  };

  const sendMessage = async (
    definedMessage,
    nStep = HADITH_CHAT_AUTOSTEP.Normal
  ) => {
    if (nStep == HADITH_CHAT_AUTOSTEP.Normal && inputBarText.length == 0) {
      return;
    }

    if (callingBot) {
      return;
    }

    Keyboard.dismiss();

    if (globalStore.nChatGPTCalls > 10000) {
      Alert.alert("Error", "You've reached the limit of your AI usage!");
      return;
    }

    globalStore.setChatGPTCalls(globalStore.nChatGPTCalls + 1);
    AsyncStorage.setItem(
      "@chatgptcalls",
      JSON.stringify(globalStore.nChatGPTCalls + 1)
    );

    let updatedInputBarText = inputBarText;
    if (
      nStep == HADITH_CHAT_AUTOSTEP.Explain ||
      nStep == HADITH_CHAT_AUTOSTEP.AutoSuggest ||
      nStep == HADITH_CHAT_AUTOSTEP.AutoQuestion
    ) {
      updatedInputBarText = definedMessage;
    }

    const userMessage = { role: "user", content: updatedInputBarText };
    let chatGPTContent = "";
    if (nStep == HADITH_CHAT_AUTOSTEP.Explain) {
      chatGPTContent = `Explain this hadith: ${hadith.content}. ${CHATGPT_ONLY_HADITH}`;
    } else if (nStep == HADITH_CHAT_AUTOSTEP.AutoSuggest) {
      chatGPTContent = `${AUTOSUGGEST_QUESTION} ${hadith.content}`;
    } else if (nStep == HADITH_CHAT_AUTOSTEP.AutoQuestion) {
      chatGPTContent = `${definedMessage} ${hadith.content}`;
    } else {
      const bGettingMore = checkExplainMoreSentence(updatedInputBarText);

      chatGPTContent = `${updatedInputBarText}. ${
        bGettingMore ? "" : CHATGPT_ONLY_HADITH
      }`;
    }

    const chatGPTMessage = { role: "user", content: chatGPTContent };

    let updatedMessages = [];
    updatedMessages =
      nStep == HADITH_CHAT_AUTOSTEP.AutoSuggest
        ? [...messages.current]
        : [...messages.current, userMessage];

    if (nStep == HADITH_CHAT_AUTOSTEP.AutoSuggest) {
      messages.current = [...messages.current, { role: "typingAnimation" }];
    } else {
      messages.current = [
        ...messages.current,
        userMessage,
        { role: "typingAnimation" },
      ];
    }

    setCallingBot(true);
    setTimeout(async () => {
      setInputBarText("");
      goScrollToEnd();

      let chatGPTMessages = [chatGPTMessage];
      if (messages.length > 0) {
        const lastMessage = messages[messages.length - 1];
        if (lastMessage.role === "bot") {
          chatGPTMessages = [
            { role: "system", content: lastMessage.content },
            chatGPTMessage,
          ];
        }
      }

      try {
        const response = await axios.post(
          "https://api.openai.com/v1/chat/completions",
          {
            model: "gpt-3.5-turbo",
            messages: chatGPTMessages,
            //messages: bGettingMore ? chatGPTMessages : [chatGPTMessage],
          },
          {
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${CHATGPT_API_KEY}`,
            },
          }
        );

        setBotResponseIdx(1);

        let choices = response.data.choices[0].message.content.split(/[\r\n]+/);
        choices = choices.filter((item) => item.trim().length > 0);

        let botMessage = {};

        if (nStep == HADITH_CHAT_AUTOSTEP.AutoSuggest) {
          setChatAvailable(true);

          autoQuestions.current = choices;

          botMessage = {
            role: "autoquestions",
            content: choices,
          };

          messages.current = [...updatedMessages, botMessage];
        } else {
          if (choices.length > 1) {
            botResponses.current = choices;

            setChatAvailable(false);
          } else {
            if (globalStore.autoSuggest) {
              if (autoQuestions.length == 0) {
                setChatAvailable(true);
              } else {
                setChatAvailable(false);
              }
            } else {
              setChatAvailable(true);
              setChatStatus(HADITH_CHAT_AUTOSTEP.Normal);
            }

            botResponses.current = [];
          }

          botMessage = {
            role: "bot",
            content:
              choices.length > 1
                ? choices[0]
                : response.data.choices[0].message.content,
          };

          messages.current = [...updatedMessages, botMessage];
        }

        setCallingBot(false);
        updateChatHistory([userMessage, botMessage]);

        setTimeout(() => {
          goScrollToEnd();
        }, 300);
      } catch (error) {
        messages.current = updatedMessages;
        setTimeout(() => goScrollToEnd(), 300);
        setCallingBot(false);

        updateChatHistory([userMessage]);
      }
    }, 300);
  };

  const onChangeInputBarText = (text) => {
    if (callingBot) return;

    chatStatus == HADITH_CHAT_AUTOSTEP.Normal &&
      chatAvailable &&
      setInputBarText(text);
  };

  const onInputSizeChange = () => {
    setTimeout(() => goScrollToEnd(false), 300);
  };

  const closeModal = () => {
    setModalVisible(false);
  };

  const onContinueBotResponse = () => {
    const botMessage = {
      role: "bot",
      content: botResponses.current[botResponseIdx],
    };

    messages.current = [...messages.current, botMessage];

    setBotResponseIdx(botResponseIdx + 1);

    updateChatHistory([botMessage]);

    if (
      globalStore.autoSuggest &&
      chatStatus != HADITH_CHAT_AUTOSTEP.Explain &&
      autoQuestions.current.length == 0 &&
      botResponseIdx + 1 == botResponses.current.length
    ) {
      setChatAvailable(true);
      setChatStatus(HADITH_CHAT_AUTOSTEP.Normal);
    }

    if (
      !globalStore.autoSuggest &&
      botResponseIdx + 1 == botResponses.current.length
    ) {
      setChatAvailable(true);
      setChatStatus(HADITH_CHAT_AUTOSTEP.Normal);
    }

    setTimeout(() => {
      goScrollToEnd();
    }, 300);
  };

  const onOKBotResponse = () => {
    setChatAvailable(true);
    setChatStatus(HADITH_CHAT_AUTOSTEP.Normal);

    console.log(chatStatus, autoQuestions.current.length);
    if (chatStatus == HADITH_CHAT_AUTOSTEP.Explain) {
      goScrollToEnd();

      sendMessage(AUTOSUGGEST_QUESTION, HADITH_CHAT_AUTOSTEP.AutoSuggest);
    } else if (autoQuestions.current.length > 0) {
      autoQuestionMessage = {
        role: "autoquestions",
        content: [...autoQuestions.current],
      };

      messages.current = [...messages.current, autoQuestionMessage];
      setTriggerRender((prev) => !prev);

      setTimeout(() => {
        goScrollToEnd();
      }, 300);
    }
  };

  const onPickedAutoQuestion = (autoquestion) => {
    let updatedAutoQuestions = [...autoQuestions.current];
    updatedAutoQuestions = updatedAutoQuestions.filter(
      (item) => item != autoquestion
    );
    autoQuestions.current = updatedAutoQuestions;

    let currentMessages = [...messages.current];
    currentMessages = currentMessages.filter(
      (item) => item.role != "autoquestions"
    );
    currentMessages = currentMessages.filter(
      (item) => item.content != AUTOSUGGEST_QUESTION
    );
    messages.current = currentMessages;
    setTriggerRender(!triggerRender);
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

    setTimeout(
      () => sendMessage(autoquestion, HADITH_CHAT_AUTOSTEP.AutoQuestion),
      300
    );
  };

  const onTurnOffAutoQuestions = () => {
    let currentMessages = [...messages.current];
    currentMessages = currentMessages.filter(
      (item) => item.role != "autoquestions"
    );
    currentMessages = currentMessages.filter(
      (item) => item.content != AUTOSUGGEST_QUESTION
    );

    setBotResponseIdx(1);
    botResponses.current = [];
    autoQuestions.current = [];
    messages.current = [...currentMessages];

    setTriggerRender((prev) => !prev);
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);

    setTimeout(() => {
      goScrollToEnd(false);
    }, 300);
  };

  const onRefresh = () => {
    setRefreshing(true);
    if (nHistoryIdx * MESSAGES_LOAD_AMOUNT > chatHistory.length) {
      setRefreshing(false);
    } else {
      let startIdx =
        chatHistory.length - (nHistoryIdx + 1) * MESSAGES_LOAD_AMOUNT;
      let endIdx = chatHistory.length - nHistoryIdx * MESSAGES_LOAD_AMOUNT;
      let fetchedPriorMessages = chatHistory.slice(
        startIdx < 0 ? 0 : startIdx,
        endIdx
      );

      setTimeout(() => {
        messages.current = [...fetchedPriorMessages, ...messages.current];
        setHistoryIdx(nHistoryIdx + 1);

        setRefreshing(false);
      }, 1000);
    }
  };

  return (
    <View style={styles.container}>
      <FocusAwareStatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.title}>Explain Hadith</Text>
        <TouchableOpacity
          onPress={onCloseBottomSheet}
          hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
        >
          <MaterialCommunityIcons name="close" color="#C17C74" size={26} />
        </TouchableOpacity>
      </View>
      <View
        style={[
          styles.chatContainer,
          { marginBottom: keyboardVisible ? 10 : getBottomSpace() + 10 },
        ]}
      >
        <Animated.ScrollView
          keyboardDismissMode={"on-drag"}
          ref={scrollViewRef}
          style={{ flex: 1 }}
          useNative
          refreshControl={
            <RefreshControl
              tintColor={"#583F3C"}
              title="Loading prior messages..."
              titleColor={"#583F3C"}
              refreshing={refreshing}
              onRefresh={onRefresh}
            />
          }
        >
          {triggerRender == triggerRender &&
            messages.current.map((message, index) => (
              <MessageBubble
                key={index}
                direction={message.role}
                text={message.content}
                showContinue={
                  index === messages.current.length - 1 &&
                  botResponses.current.length > 1 &&
                  botResponseIdx <= botResponses.current.length - 1
                    ? true
                    : false
                }
                showOK={
                  globalStore.autoSuggest &&
                  index === messages.current.length - 1 &&
                  (chatStatus == HADITH_CHAT_AUTOSTEP.Explain ||
                    autoQuestions.current.length >= 1)
                }
                onContinue={onContinueBotResponse}
                onOK={onOKBotResponse}
                onPickedAutoQuetion={onPickedAutoQuestion}
                onTurnOffAutoQuestions={onTurnOffAutoQuestions}
              />
            ))}
        </Animated.ScrollView>
        <InputBar
          disabled={
            chatStatus == HADITH_CHAT_AUTOSTEP.Normal &&
            chatAvailable &&
            !callingBot
              ? false
              : true
          }
          autogrowInput={inputBarRef}
          fromTab={false}
          onSendPressed={() => sendMessage("")}
          onSizeChange={() => onInputSizeChange()}
          onChangeText={(text) => onChangeInputBarText(text)}
          text={inputBarText}
        />
        <KeyboardSpacer />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6E0D3",
  },
  header: {
    paddingHorizontal: 20,
    height: 80,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  tooltip: {
    padding: 4,
    fontFamily: "Lora-Italic",
    fontSize: 12,
  },
  title: {
    fontSize: 20,
    color: "#583F3C",
    fontFamily: "Rufina-Bold",
  },
  chatContainer: {
    flex: 1,
    flexDirection: "column",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginBottom: 10,
  },
});

export default ExplainHadithChat;
