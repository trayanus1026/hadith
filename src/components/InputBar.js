import React, { useState, useEffect, useRef } from "react";
import {
  SafeAreaView,
  View,
  FlatList,
  StyleSheet,
  Image,
  Text,
  TouchableOpacity,
  Dimensions,
  TouchableHighlight,
  StatusBar,
} from "react-native";
import AutogrowInput from "react-native-autogrow-input";
import icon_send from "../images/btn_send.png";

const { width, height } = Dimensions.get("window");

const InputBar = ({
  autogrowInput,
  onSendPressed,
  onSizeChange,
  onChangeText,
  disabled,
  text,
  fromTab = true,
}) => {
  const [maxHeight, setMaxHeight] = useState(30);

  useEffect(() => {
    if (autogrowInput.current && text.length == 0) {
      setTimeout(() => {
        setMaxHeight(160);
        autogrowInput.current.resetInputText();
      }, 300);
    }
  }, [text, autogrowInput]);

  return (
    <View style={styles.inputBar} pointerEvents={disabled ? "none" : "auto"}>
      <AutogrowInput
        style={styles.textBox}
        ref={autogrowInput}
        multiline={true}
        defaultHeight={30}
        maxHeight={fromTab ? 160 : maxHeight}
        placeholder={
          fromTab ? "Ask questions on hadiths and Islam" : "Start typing"
        }
        placeholderTextColor={disabled ? "white" : "#2b1c0da6"}
        onChangeText={(text) => onChangeText(text)}
        onContentSizeChange={onSizeChange}
        value={text}
      />
      <TouchableOpacity
        disabled={disabled || (text.length > 0 ? false : true)}
        style={styles.sendButton}
        hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
        onPress={() => onSendPressed()}
      >
        <Image source={icon_send} style={{ width: 30, height: 30 }} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  inputBar: {
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    borderRadius: 25,
    alignItems: "flex-end",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 12,
  },

  textBox: {
    flex: 1,
    fontSize: 16,
    paddingHorizontal: 10,
    fontFamily: "Lora",
  },

  sendButton: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 10,
  },
});

export default InputBar;
