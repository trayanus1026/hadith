import React, { useRef, useState, useEffect, useContext } from "react";
import {
  Button,
  View,
  Text,
  SafeAreaView,
  Dimensions,
  TouchableOpacity,
  ScrollView,
  Alert,
  Animated,
  FlatList,
  StyleSheet,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import AsyncStorage from "@react-native-community/async-storage";

import AppContext from "../components/AppContext";
import {
  getContentNoFromHadithInfo,
  checkFav,
  removeFav,
  generateUUID,
} from "../utils";

const { width, height } = Dimensions.get("window");

function Bookmarks() {
  const navigation = useNavigation();
  const globalStore = useContext(AppContext);

  const onPressed = (selectedHadith) => {
    let realContentInfo = getContentNoFromHadithInfo(
      globalStore.totalHadiths,
      selectedHadith
    );
    globalStore.setBookInfo({
      bookNo: selectedHadith.bid,
      subBookNo: realContentInfo.subBookNo,
      contentNo: realContentInfo.contentNo,
    });
    navigation.navigate("BookView");
  };

  const renderItem = ({ item, index }) => (
    <View style={styles.itemCanvas} key={index}>
      <View
        style={[
          styles.itemContainer,
          {
            borderBottomWidth:
              index == globalStore.bookmarkHadiths.length - 1 ? 0 : 1,
          },
        ]}
      >
        <TouchableOpacity style={styles.item} onPress={() => onPressed(item)}>
          <Text style={styles.title}>
            Bk.{" "}
            {item.bid == 0
              ? getContentNoFromHadithInfo(globalStore.totalHadiths, item)
                  .subBookNo + 1
              : item.book}
            , {item.book}.{item.number}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {globalStore.bookmarkHadiths.length == 0 ? (
        <View
          style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
        >
          <Text
            style={{
              color: "#7A274C",
              fontSize: 16,
              fontFamily: "Lora-Regular",
              marginBottom: 60,
            }}
          >
            No Bookmarks!
          </Text>
        </View>
      ) : (
        <FlatList
          data={globalStore.bookmarkHadiths}
          renderItem={renderItem}
          keyExtractor={(item) => generateUUID(10)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  itemCanvas: {
    flex: 1,
    paddingLeft: 20,
    paddingRight: 20,
  },
  itemContainer: {
    paddingTop: 20,
    paddingBottom: 20,
    flex: 1,
    borderBottomColor: "#E9CFC0",
    borderBottomWidth: 1,
  },
  item: {},
  title: {
    fontSize: 18,
    textAlign: "left",
    color: "#7A274C",
    fontFamily: "Lora-Regular",
  },
});

export default Bookmarks;
