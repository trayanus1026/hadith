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
import AppContext from "../components/AppContext";

const { width, height } = Dimensions.get("window");

function Contents() {
  const navigation = useNavigation();
  const globalStore = useContext(AppContext);

  let { bookNo } = globalStore.bookInfo;
  let DATA = globalStore.totalHadiths[bookNo].list;

  const onPressed = (subBookNo) => {
    console.log(subBookNo);
    globalStore.setBookInfo({
      ...globalStore.bookInfo,
      subBookNo: subBookNo - 1,
      contentNo: 0,
    });
    navigation.navigate("BookVolume");
  };

  const renderItem = ({ item, index }) => (
    <View style={styles.itemCanvas} key={index}>
      <View
        style={[
          styles.itemContainer,
          { borderBottomWidth: index == DATA.length - 1 ? 0 : 1 },
        ]}
      >
        <TouchableOpacity
          style={styles.item}
          onPress={() => onPressed(item.book)}
        >
          <Text style={styles.title}>
            Bk. {item.book}: {item.name}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={DATA}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
      />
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

export default Contents;
