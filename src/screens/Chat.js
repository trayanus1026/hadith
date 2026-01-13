import React, { useState, useContext, useRef, useEffect } from "react";
import {
  ImageBackground,
  Image,
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  TextInput,
  TouchableHighlight,
  RefreshControl,
  ActionSheetIOS,
  Alert,
  Keyboard,
  Dimensions,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-community/async-storage";
import KeyboardSpacer from "react-native-keyboard-spacer";
import AutogrowInput from "react-native-autogrow-input";
import Spinner from "react-native-loading-spinner-overlay";
import PayWall from "../components/Paywall";

import AppContext from "../components/AppContext";
import FocusAwareStatusBar from "../components/FocusAwareStatusBar";
import InputBar from "../components/InputBar";
import MessageBubble from "../components/MessageBubble";
import {
  getRandomInt,
  CHATGPT_API_KEY,
  MESSAGES_LOAD_AMOUNT,
  CHATGPT_ONLY_HADITH,
  checkExplainMoreSentence,
} from "../utils";
import {
  arrBookNames,
  arrPurchaseBookNames,
  IAP,
  FULL_IAPS_PACK,
  makeAvailableBooksIDsFromIAP,
} from "../utils";
import {
  getStatusBarHeight,
  getBottomSpace,
} from "react-native-iphone-screen-helper";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import Tooltip from "react-native-walkthrough-tooltip";
import icon_info from "../images/icon_info.png";
import axios from "axios";
import Toast from "react-native-toast-message";

import { NativeModules } from "react-native";
const { InAppUtils } = NativeModules;
const { width, height } = Dimensions.get("window");

function Chat() {
  const navigation = useNavigation();
  const globalStore = useContext(AppContext);
  const [chatHistory, setChatHistory] = useState([]);
  const [isModalVisible, setModalVisible] = useState(false);

  const scrollViewRef = useRef();
  const inputBarRef = useRef();

  const [refreshing, setRefreshing] = useState(false);
  const [nHistoryIdx, setHistoryIdx] = useState(0);

  const [isMounted, setMounted] = useState(false);

  const [inputBarText, setInputBarText] = useState("");
  const [messages, setMessages] = useState([]);
  const [tooltipVisible, setTooltipVisible] = useState(false);

  const [callingBot, setCallingBot] = useState(false);

  const [botResponses, setBotResponses] = useState([]);
  const [botResponseIdx, setBotResponseIdx] = useState(0);

  const [showLoading, setShowLoading] = useState(false);
  const bPurchasingOrRestoring = useRef(false);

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

    if (inputBarRef) {
      setTimeout(() => inputBarRef.current.focus(), 300);
    }

    fetchChatHistory();
    setTimeout(() => goScrollToEnd(), 300);
  }, [isMounted]);

  const fetchChatHistory = async () => {
    const value = await AsyncStorage.getItem("@mainchathistory");
    const arrayData = JSON.parse(value);
    if (arrayData) {
      setChatHistory(arrayData);

      let startIdx =
        arrayData.length - (nHistoryIdx + 1) * MESSAGES_LOAD_AMOUNT;
      let endIdx = arrayData.length;
      setMessages(arrayData.slice(startIdx < 0 ? 0 : startIdx, endIdx));
      setHistoryIdx(nHistoryIdx + 1);
    }
  };

  const goScrollToEnd = (bAnimated = true) => {
    if (scrollViewRef.current) {
      scrollViewRef.current.scrollToEnd({ animated: bAnimated });
    }
  };

  const keyboardDidShow = (e) => {
    goScrollToEnd();
  };

  const keyboardDidHide = (e) => {
    goScrollToEnd();
  };

  const updateChatHistory = (newMessages) => {
    let newMessageHistory = [...chatHistory, ...newMessages];
    setChatHistory(newMessageHistory);
    AsyncStorage.setItem("@mainchathistory", JSON.stringify(newMessageHistory));
  };

  const sendMessage = async () => {
    if (inputBarText.length == 0) {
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

    if (
      globalStore.firstTimeExplainHadith ||
      globalStore.availableExplainHadith
    ) {
      const userMessage = { role: "user", content: inputBarText };
      const chatGPTMessage = {
        role: "user",
        content: `${inputBarText}. ${
          checkExplainMoreSentence(inputBarText) ? "" : CHATGPT_ONLY_HADITH
        }`,
      };
      const updatedMessages = [...messages, userMessage];

      setMessages((prevMessages) => [
        ...prevMessages,
        userMessage,
        { role: "typingAnimation" },
      ]);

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

        console.log(chatGPTMessages);

        try {
          const response = await axios.post(
            "https://api.openai.com/v1/chat/completions",
            {
              model: "gpt-3.5-turbo",
              messages: chatGPTMessages,
            },
            {
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${CHATGPT_API_KEY}`,
              },
            }
          );

          setBotResponses([]);
          setBotResponseIdx(1);

          let choices =
            response.data.choices[0].message.content.split(/[\r\n]+/);
          choices = choices.filter((item) => item.trim().length > 0);

          if (choices.length > 1) {
            setBotResponses(choices);
            setBotResponseIdx(1);
          }
          const botMessage = {
            role: "bot",
            content:
              choices.length > 0
                ? choices[0]
                : response.data.choices[0].message.content,
          };

          setMessages([...updatedMessages, botMessage]);
          setTimeout(() => goScrollToEnd(), 300);
          setCallingBot(false);

          updateChatHistory([userMessage, botMessage]);
        } catch (error) {
          setMessages(updatedMessages);
          setTimeout(() => goScrollToEnd(), 300);
          setCallingBot(false);

          updateChatHistory([userMessage]);

          Toast.show({
            type: "error",
            text1: `Error sending message:, ${error}`,
          });
        }
      }, 300);
    } else {
      setTimeout(() => setModalVisible(true), 300);
    }
  };

  const callbackRestorePurchase = () => {
    setModalVisible(false);

    setTimeout(() => {
      restorePurchase();
    }, 300);
  };

  const callbackPurchaseBook = (bPurchaseAll = false) => {
    setModalVisible(false);

    setTimeout(() => {
      purchaseBooks(-1, IAP.ALL_BOOKS);
    }, 300);
  };

  const purchaseBooks = (nBookIdx, strPurchaseID) => {
    bPurchasingOrRestoring.current = true;
    setShowLoading(true);

    InAppUtils.canMakePayments((canMakePayments) => {
      if (!canMakePayments) {
        setShowLoading(false);
        Alert.alert(
          "Not Allowed",
          "This device is not allowed to make purchases. Please check restrictions on device"
        );
      } else {
        InAppUtils.loadProducts(FULL_IAPS_PACK, (error, products) => {
          if (error) {
            setShowLoading(false);
            Alert.alert("Error", "Failed to load products. Please try again!");
          } else {
            let bProductFound = false;
            products.forEach((purchase) => {
              if (purchase.identifier == strPurchaseID) {
                bProductFound = true;
              }
            });

            if (bProductFound) {
              //purchase product
              InAppUtils.purchaseProduct(strPurchaseID, (error, response) => {
                // NOTE for v3.0: User can cancel the payment which will be available as error object here.
                setShowLoading(false);

                if (response && response.productIdentifier) {
                  //unlock store here.
                  if (nBookIdx == -1) {
                    Alert.alert(
                      "Success",
                      "All books are now available to you!"
                    );
                    updateAvailableBookIDs([
                      0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13,
                    ]);

                    AsyncStorage.setItem(
                      "@availableexplainhadith",
                      JSON.stringify(true)
                    );
                    globalStore.setAvailableExplainHadith(true);
                  } else {
                    updateAvailableBookIDs([nBookIdx]);

                    globalStore.setBookInfo({
                      bookNo: nBookIdx,
                      subBookNo: 0,
                      contentNo: 0,
                    });
                    navigation.navigate("BookTitle");
                  }
                } else {
                  Alert.alert("Error", "Failed to purchase. Please try again!");
                }
              });
            } else {
              setShowLoading(false);
              Alert.alert(
                "Error",
                "Failed to load selected product. Please try again!"
              );
            }
          }
        });
      }
    });
  };

  const restorePurchase = () => {
    bPurchasingOrRestoring.current = false;
    setShowLoading(true);

    InAppUtils.restorePurchases((error, response) => {
      setShowLoading(false);

      if (error) {
        Alert.alert("Error", "Could not connect to itunes store.");
      } else {
        if (response.length === 0) {
          Alert.alert(
            "No Purchases",
            "We didn't find any purchases to restore."
          );
          return;
        }

        let purchasedBookIDs = [];
        response.forEach((purchase) => {
          purchasedBookIDs = makeAvailableBooksIDsFromIAP(
            purchase.productIdentifier,
            purchasedBookIDs
          );

          if (purchase.productIdentifier === IAP.ALL_BOOKS) {
            purchasedBookIDs = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
            AsyncStorage.setItem(
              "@availableexplainhadith",
              JSON.stringify(true)
            );
            globalStore.setAvailableExplainHadith(true);
          }
        });
        updateAvailableBookIDs(purchasedBookIDs);

        Alert.alert("Success", "Restored all your purchases successfully!");
      }
    });
  };

  const updateAvailableBookIDs = async (bookIDs) => {
    const uniqueIDs = Array.from(
      new Set([...globalStore.availableBookIDs, ...bookIDs])
    );
    const finalIDs = uniqueIDs.sort((a, b) => a - b);

    globalStore.setAvailableBookIDs(finalIDs);
    AsyncStorage.setItem("@availablebookids", JSON.stringify(finalIDs));
  };

  const onChangeInputBarText = (text) => {
    setInputBarText(text);
  };

  const onInputSizeChange = () => {
    setTimeout(() => goScrollToEnd(false), 300);
  };

  const onContinueBotResponse = () => {
    const botMessage = {
      role: "bot",
      content: botResponses[botResponseIdx],
    };

    setMessages([...messages, botMessage]);
    setBotResponseIdx(botResponseIdx + 1);

    updateChatHistory([botMessage]);

    setTimeout(() => goScrollToEnd(), 300);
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
        setMessages([...fetchedPriorMessages, ...messages]);
        setHistoryIdx(nHistoryIdx + 1);

        setRefreshing(false);
      }, 1000);
    }
  };

  return (
    <View style={styles.container}>
      <FocusAwareStatusBar barStyle="dark-content" />
      <Spinner
        visible={showLoading}
        textContent={
          bPurchasingOrRestoring.current
            ? "Purchasing..."
            : "Restoring purchases..."
        }
        textStyle={styles.spinnerTextStyle}
      />
      <View style={styles.header}>
        <Text style={styles.title}>Chat</Text>
        <Tooltip
          isVisible={tooltipVisible}
          arrowSize={{ width: 0, height: 0 }}
          tooltipStyle={{ width: 180 }}
          disableShadow={true}
          content={
            <Text style={styles.tooltip}>This chat is generated by AI.</Text>
          }
          placement="bottom"
          onClose={() => setTooltipVisible(false)}
        >
          <TouchableOpacity
            style={styles.info}
            onPress={() => setTooltipVisible(true)}
            hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
          >
            <MaterialCommunityIcons
              name="information-variant"
              color="#FFFFFF"
              size={12}
            />
          </TouchableOpacity>
        </Tooltip>
        <TouchableOpacity
          style={styles.settings}
          onPress={() => navigation.navigate("Settings")}
          hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
        >
          <MaterialCommunityIcons name="cog" color="#C17C74" size={26} />
        </TouchableOpacity>
      </View>
      <View style={styles.chatContainer}>
        <ScrollView
          ref={scrollViewRef}
          keyboardDismissMode={"on-drag"}
          refreshControl={
            <RefreshControl
              tintColor={"#583F3C"}
              title="Loading prior messages..."
              titleColor={"#583F3C"}
              refreshing={refreshing}
              onRefresh={onRefresh}
            />
          }
          style={{ flex: 1 }}
        >
          {messages.map((message, index) => (
            <MessageBubble
              key={index}
              direction={message.role}
              text={message.content}
              showContinue={
                index === messages.length - 1 &&
                botResponses.length > 1 &&
                botResponseIdx <= botResponses.length - 1
                  ? true
                  : false
              }
              onContinue={onContinueBotResponse}
            />
          ))}
        </ScrollView>
        <InputBar
          autogrowInput={inputBarRef}
          disabled={
            callingBot ||
            (botResponseIdx < botResponses.length && botResponses.length > 1)
              ? true
              : false
          }
          onSendPressed={() => sendMessage()}
          onSizeChange={() => onInputSizeChange()}
          onChangeText={(text) => onChangeInputBarText(text)}
          text={inputBarText}
        />
        <KeyboardSpacer />
      </View>
      {isModalVisible && (
        <PayWall
          isModalVisible={isModalVisible}
          setModalVisible={setModalVisible}
          title={""}
          onlyAllPurchase={true}
          purchaseBook={callbackPurchaseBook}
          restorePurchase={callbackRestorePurchase}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F6E0D3",
  },
  header: {
    position: "relative",
    height: 110,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: getStatusBarHeight(),
  },
  info: {
    marginTop: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#9B3763",
    borderRadius: 20,
    width: 16,
    height: 16,
  },
  settings: {
    position: "absolute",
    right: 25,
    top: 25,
  },
  tooltip: {
    padding: 4,
    fontFamily: "Lora-Italic",
    fontSize: 12,
  },
  title: {
    fontSize: 30,
    paddingTop: 40,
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
  inputBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 5,
    paddingVertical: 3,
  },
  textBox: {
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "gray",
    flex: 1,
    fontSize: 16,
    paddingHorizontal: 10,
  },
  sendButton: {
    justifyContent: "center",
    alignItems: "center",
    paddingLeft: 15,
    marginLeft: 5,
    paddingRight: 15,
    borderRadius: 5,
    backgroundColor: "#66db30",
  },
  spinnerTextStyle: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
    fontFamily: "Lora-Regular",
    fontSize: 20,
    marginBottom: 40,
  },
});

export default Chat;
