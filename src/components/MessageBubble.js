import React, { useState, useLayoutEffect } from "react";
import {
  SafeAreaView,
  View,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  Dimensions,
  StatusBar,
  Animated,
} from "react-native";
import { TypingAnimation } from "react-native-typing-animation";

const { width, height } = Dimensions.get("window");

const MessageBubble = ({
  direction,
  text,
  showContinue = false,
  showOK = false,
  onContinue,
  onOK,
  onPickedAutoQuetion,
  onTurnOffAutoQuestions,
}) => {
  const [viewWidth, setViewWidth] = useState(0);

  const onLayout = (event) => {
    const { width } = event.nativeEvent.layout;
    setViewWidth(width);
  };

  const makeAutoQuestions = () => (
    <Animated.View style={{ flex: 1, flexDirection: "column" }}>
      {text.map((item, index) => (
        <TouchableOpacity
          key={`autoquestion_${index}`}
          onPress={() => onPickedAutoQuetion(item)}
          style={{
            justifyContent: "flex-end",
            flexDirection: "row",
          }}
        >
          <View onLayout={onLayout} style={styles.autoQuestionBubble}>
            <Text style={styles.autoQuestionBubbleText}>{item}</Text>
          </View>
        </TouchableOpacity>
      ))}
      <TouchableOpacity onPress={onTurnOffAutoQuestions}>
        <Text style={styles.textTurnOff}>turn off autosuggested questions</Text>
      </TouchableOpacity>
    </Animated.View>
  );

  const makeBubble = () => (
    <Animated.View style={{ flex: 1, flexDirection: "column" }}>
      <View
        style={{
          justifyContent: direction === "user" ? "flex-end" : "flex-start",
          flexDirection: "row",
        }}
      >
        <View
          onLayout={onLayout}
          style={
            direction === "user"
              ? styles.messageBubbleRight
              : styles.messageBubbleLeft
          }
        >
          {direction === "typingAnimation" ? (
            <TypingAnimation
              style={{ marginBottom: 16 }}
              dotColor="white"
              dotMargin={10}
              dotAmplitude={3}
              dotSpeed={0.15}
              dotRadius={4.0}
              dotX={20}
              dotY={6}
            />
          ) : (
            <Text
              style={
                direction === "user"
                  ? styles.messageBubbleTextRight
                  : styles.messageBubbleTextLeft
              }
            >
              {text}
            </Text>
          )}
        </View>
      </View>
      {showContinue && direction === "bot" && (
        <TouchableOpacity
          style={[
            styles.buttonContinue,
            { marginLeft: viewWidth > 128 ? viewWidth - 128 : 0 },
          ]}
          onPress={onContinue}
        >
          <Text style={styles.textContinue}>Continue</Text>
        </TouchableOpacity>
      )}
      {!showContinue && showOK && direction === "bot" && (
        <TouchableOpacity
          style={[
            styles.buttonContinue,
            { marginLeft: viewWidth > 128 ? viewWidth - 128 : 0 },
          ]}
          onPress={onOK}
        >
          <Text style={styles.textContinue}>OK</Text>
        </TouchableOpacity>
      )}
    </Animated.View>
  );

  return direction == "autoquestions" ? makeAutoQuestions() : makeBubble();
};

const styles = StyleSheet.create({
  buttonContinue: {
    marginLeft: 0,
    marginBottom: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#9B3763",
    width: 108,
    height: 36,
    borderRadius: 12,
  },
  textContinue: {
    color: "white",
    fontSize: 14,
    fontFamily: "Lora-Regular",
  },
  messageBubbleLeft: {
    minWidth: 80,
    maxWidth: "80%",
    padding: 15,
    backgroundColor: "#9B3763",
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 25,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    marginBottom: 10,
  },
  messageBubbleTextLeft: {
    color: "white",
    fontSize: 16,
    fontFamily: "Lora-Italic",
  },
  messageBubbleRight: {
    minWidth: 80,
    maxWidth: "80%",
    backgroundColor: "#FFF4ED",
    padding: 15,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 0,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    marginBottom: 10,
  },
  messageBubbleTextRight: {
    color: "black",
    fontSize: 16,
    fontFamily: "Lora-Italic",
  },
  autoQuestionBubble: {
    minWidth: 80,
    maxWidth: "80%",
    backgroundColor: "#FFCA9C",
    padding: 15,
    borderRadius: 25,
    marginBottom: 10,
  },
  autoQuestionBubbleText: {
    color: "black",
    fontSize: 16,
    fontFamily: "Lora-Italic",
  },
  textTurnOff: {
    color: "#9B3763",
    fontSize: 14,
    fontFamily: "Lora-Italic",
    textAlign: "right",
    marginBottom: 16,
  },
});

export default MessageBubble;
