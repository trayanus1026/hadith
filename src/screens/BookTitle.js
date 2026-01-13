import React, { useContext } from "react";
import {
  Button,
  View,
  Text,
  SafeAreaView,
  Dimensions,
  Image,
  Platform,
  StyleSheet,
} from "react-native";
import AppContext from "../components/AppContext";

import bookThumbnail1 from "../images/thumb1.png";
import bookThumbnail2 from "../images/thumb2.png";
import bookThumbnail3 from "../images/thumb3.png";
import bookThumbnail4 from "../images/thumb4.png";
import bookThumbnail5 from "../images/thumb5.png";
import bookThumbnail6 from "../images/thumb6.png";

const { width, height } = Dimensions.get("window");
import { arrBookNames } from "../utils";

function BookTitle({ navigation }) {
  let images = [
    bookThumbnail1,
    bookThumbnail2,
    bookThumbnail3,
    bookThumbnail4,
    bookThumbnail5,
    bookThumbnail6,
  ];
  const globalStore = useContext(AppContext);

  let title = arrBookNames[globalStore.bookInfo.bookNo];

  return (
    <View
      style={styles.container}
      onStartShouldSetResponder={() => navigation.navigate("BookVolume")}
    >
      <View style={styles.leftRect}>
        <View
          opacity={0.32}
          style={{
            position: "absolute",
            left: -width / 8,
            top: 60,
            bottom: 80,
            width: width / 3,
            height: width / 3,
          }}
        >
          <Image
            source={images[globalStore.bookInfo.bookNo % 6]}
            style={{ width: "100%", height: "100%", resizeMode: "cover" }}
          />
        </View>
      </View>
      <View style={styles.content}>
        <View style={styles.realContent}>
          <Text style={styles.text}>{title}</Text>
        </View>
      </View>
      <View style={styles.rightRect}>
        <View
          opacity={0.32}
          style={{
            position: "absolute",
            right: -width / 4,
            bottom: -20,
            width: Platform.isPad ? width / 2.0 : width / 1.6,
            height: Platform.isPad ? width / 2.0 : width / 1.6,
          }}
        >
          <Image
            source={images[globalStore.bookInfo.bookNo % 6]}
            style={{ width: "100%", height: "100%", resizeMode: "cover" }}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFF4ED",
  },
  leftRect: {
    flex: 1,
  },
  rightRect: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: "center",
  },
  realContent: {
    margin: 30,
    height: "70%",
    borderBottomColor: "#E9CFC0",
    borderBottomWidth: 1,
    borderTopColor: "#E9CFC0",
    borderTopWidth: 1,
    justifyContent: "center",
  },
  text: {
    textAlign: "center",
    fontSize: 50,
    color: "#7A274C",
    fontFamily: "Rufina-Regular",
  },
});

export default BookTitle;
