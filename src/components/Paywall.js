import React, { useState, useEffect, useContext, useRef, useMemo } from "react";
import {
  ImageBackground,
  Image,
  StyleSheet,
  Text,
  TextInput,
  View,
  SafeAreaView,
  Button,
  ScrollView,
  Share,
  TouchableOpacity,
  ActionSheetIOS,
  Alert,
  Dimensions,
  findNodeHandle,
} from "react-native";
import Modal from "react-native-modal";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import AsyncStorage from "@react-native-community/async-storage";
import {
  getStatusBarHeight,
  getBottomSpace,
} from "react-native-iphone-screen-helper";
import Spinner from "react-native-loading-spinner-overlay";
import back_img from "../images/bg_afternoon.png";
import decor_icon from "../images/generation/social_morning_frame_top.png";
import AppContext from "../components/AppContext";

import {
  BottomSheetModal,
  BottomSheetModalProvider,
} from "@gorhom/bottom-sheet";
import BottomSheet from "react-native-gesture-bottom-sheet";
import {
  arrPurchaseBookNames,
  IAP,
  FULL_IAPS_PACK,
  makeAvailableBooksIDsFromIAP,
} from "../utils";

import { NativeModules } from "react-native";
const { InAppUtils } = NativeModules;

const { width, height } = Dimensions.get("window");

function PayWall({
  isModalVisible,
  setModalVisible,
  title = "",
  purchaseBook,
  restorePurchase,
  onlyAllPurchase = false,
}) {
  const globalStore = useContext(AppContext);

  const [isMounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    return () => {
      setMounted(true);
    };
  }, []);

  return (
    <BottomSheetModalProvider>
      <Modal
        isVisible={isModalVisible}
        style={styles.modal}
        useNativeDriver={true}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        animationInTiming={300}
        animationOutTiming={300}
        backdropTransitionInTiming={300}
        backdropTransitionOutTiming={300}
      >
        <View style={styles.container}>
          <View style={styles.innerContainer}>
            <View style={styles.canvas}>
              <Image
                source={back_img}
                resizeMode="cover"
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  zIndex: 30,
                  borderRadius: 10,
                }}
              />
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={{
                  position: "absolute",
                  zIndex: 100,
                  right: 10,
                  top: 10,
                }}
                hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
              >
                <MaterialCommunityIcons
                  name="close"
                  color={"white"}
                  size={20}
                />
              </TouchableOpacity>
              <View
                style={[styles.main, { height: onlyAllPurchase ? 280 : 345 }]}
              >
                <Image
                  source={decor_icon}
                  resizeMode="contain"
                  style={{ width: 32, height: 32 }}
                />
                <Text style={styles.title}>DEEPEN YOUR KNOWLEDGE OF ISLAM</Text>
                {!onlyAllPurchase && (
                  <TouchableOpacity
                    style={styles.btnPurchase}
                    onPress={() => purchaseBook()}
                  >
                    <Text style={styles.titleButton}>{`${title} ($1.99)`}</Text>
                  </TouchableOpacity>
                )}
                <TouchableOpacity
                  style={styles.btnPurchase}
                  onPress={() => purchaseBook(true)}
                >
                  <Text style={styles.titleButton}>All books + Hadith</Text>
                  <Text style={styles.titleButton}>explainer ($4.99)</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.btnRestore}
                  onPress={() => restorePurchase()}
                >
                  <Text style={styles.titleRestore}>Restore Purchase</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </BottomSheetModalProvider>
  );
}

const styles = StyleSheet.create({
  modal: {
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    width: width - 40,
    height: height - getStatusBarHeight() - getBottomSpace(),
    position: "relative",
  },
  innerContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 10,
    flex: 1,
    borderRadius: 10,
  },
  canvas: {
    position: "relative",
    flex: 1,
    borderRadius: 10,
  },
  main: {
    width: "100%",
    paddingVertical: 10,
    paddingHorizontal: 20,
    height: 345,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 60,
  },
  title: {
    marginTop: 12,
    marginBottom: 12,
    fontSize: 16,
    fontWeight: "bold",
    color: "white",
    fontFamily: "Lora-Regular",
  },
  titleButton: {
    color: "#7A274C",
    fontSize: 18,
    fontFamily: "Lora-Regular",
  },
  btnPurchase: {
    marginTop: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    borderRadius: 8,
    width: "100%",
    backgroundColor: "#FFCA9C",
  },
  btnRestore: {
    marginTop: 24,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: "#FFFFFF40",
  },
  titleRestore: {
    color: "white",
    fontSize: 15,
    fontFamily: "Lora-Regular",
  },
});

export default PayWall;
