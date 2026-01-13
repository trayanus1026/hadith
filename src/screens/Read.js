import React, { useContext, useState, useRef } from "react";
import {
  ImageBackground,
  Image,
  StyleSheet,
  Text,
  View,
  Alert,
  TouchableOpacity,
  Platform,
  SafeAreaView,
  ActionSheetIOS,
  ScrollView,
  Dimensions,
} from "react-native";
import FocusAwareStatusBar from "../components/FocusAwareStatusBar";
import AppContext from "../components/AppContext";
import {
  getStatusBarHeight,
  getBottomSpace,
} from "react-native-iphone-screen-helper";
import AsyncStorage from "@react-native-community/async-storage";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import PayWall from "../components/Paywall";
import { NativeModules } from "react-native";
const { InAppUtils } = NativeModules;

import Spinner from "react-native-loading-spinner-overlay";

import bookThumbnail1 from "../images/book_sahih_al_bukhari.png";
import bookThumbnail2 from "../images/book_sahih_muslim.png";
import bookThumbnail3 from "../images/book_sunan_abu_dawood.png";
import bookThumbnail4 from "../images/book_sunan_al_tirmidhi.png";
import bookThumbnail5 from "../images/book_sunan_al_nasai.png";
import bookThumbnail6 from "../images/book_sunan.png";
import bookThumbnail7 from "../images/book_musnad_ahmad.png";
import bookThumbnail8 from "../images/book_collections_of_forty.png";
import bookThumbnail9 from "../images/book_riyad_as_salihin.png";
import bookThumbnail10 from "../images/book_muwatta_malik.png";
import bookThumbnail11 from "../images/book_al_adab.png";
import bookThumbnail12 from "../images/book_ash_shamail.png";
import bookThumbnail13 from "../images/book_mishkat_al_masabih.png";
import bookThumbnail14 from "../images/book_bulugh_al_maram.png";

import lockIcon from "../images/lock.png";
import bookStand from "../images/book_stand.png";

import {
  arrBookNames,
  arrPurchaseBookNames,
  IAP,
  FULL_IAPS_PACK,
  makeAvailableBooksIDsFromIAP,
} from "../utils";

const { width, height } = Dimensions.get("window");
const standHeight = height - getStatusBarHeight() - getBottomSpace() - 160;

function Read({ navigation }) {
  const bookIcons = [
    [bookThumbnail1, bookThumbnail2, bookThumbnail3],
    [bookThumbnail4, bookThumbnail5, bookThumbnail6],
    [bookThumbnail7, bookThumbnail8, bookThumbnail9],
    [bookThumbnail10, bookThumbnail11, bookThumbnail12],
    [bookThumbnail13, bookThumbnail14],
  ];
  const globalStore = useContext(AppContext);

  const scrollRef = useRef(null);
  const [showScrollLabel, setShowScrollLabel] = useState(true);
  const [showLoading, setShowLoading] = useState(false);
  const bPurchasingOrRestoring = useRef(false);

  const [isModalVisible, setModalVisible] = useState(false);
  const [selBookIdx, setSelBookIdx] = useState(-1);

  const goBook = async (nBookIdx) => {
    if (globalStore.availableBookIDs.indexOf(nBookIdx) == -1) {
      setSelBookIdx(nBookIdx);
      setTimeout(() => setModalVisible(true), 300);
    } else {
      const savedData = await AsyncStorage.getItem("@savedLastView" + nBookIdx);
      if (JSON.parse(savedData) !== null) {
        globalStore.setBookInfo(JSON.parse(savedData));
        navigation.navigate("BookTitle");
      } else {
        globalStore.setBookInfo({
          bookNo: nBookIdx,
          subBookNo: 0,
          contentNo: 0,
        });
        navigation.navigate("BookTitle");
      }
    }
  };

  const callbackPurchaseBook = (bPurchaseAll = false) => {
    setModalVisible(false);

    setTimeout(() => {
      if (bPurchaseAll) {
        purchaseBooks(-1, IAP.ALL_BOOKS);
      } else {
        if (selBookIdx == 1) {
          purchaseBooks(selBookIdx, IAP.MUSLIM);
        } else if (selBookIdx == 2) {
          purchaseBooks(selBookIdx, IAP.TIRMIDHI);
        } else if (selBookIdx == 3) {
          purchaseBooks(selBookIdx, IAP.TIRMIDHI);
        } else if (selBookIdx == 4) {
          purchaseBooks(selBookIdx, IAP.NASAI);
        } else if (selBookIdx == 5) {
          purchaseBooks(selBookIdx, IAP.MAJAH);
        } else if (selBookIdx == 6) {
          purchaseBooks(selBookIdx, IAP.AHMAD);
        } else if (selBookIdx == 7) {
          purchaseBooks(selBookIdx, IAP.FORTY);
        } else if (selBookIdx == 8) {
          purchaseBooks(selBookIdx, IAP.SALIHIN);
        } else if (selBookIdx == 9) {
          purchaseBooks(selBookIdx, IAP.MALIK);
        } else if (selBookIdx == 10) {
          purchaseBooks(selBookIdx, IAP.MASABIH);
        } else if (selBookIdx == 11) {
          purchaseBooks(selBookIdx, IAP.ADAB);
        } else if (selBookIdx == 12) {
          purchaseBooks(selBookIdx, IAP.MUHAMMADIYAH);
        } else if (selBookIdx == 13) {
          purchaseBooks(selBookIdx, IAP.MARAM);
        }
      }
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

  const callbackRestorePurchase = () => {
    setModalVisible(false);
    setTimeout(() => {
      restorePurchase();
    }, 300);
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

  const handleScroll = (event) => {
    setShowScrollLabel(event.nativeEvent.contentOffset.y > 0 ? false : true);
  };

  const updateAvailableBookIDs = async (bookIDs) => {
    const uniqueIDs = Array.from(
      new Set([...globalStore.availableBookIDs, ...bookIDs])
    );
    const finalIDs = uniqueIDs.sort((a, b) => a - b);

    globalStore.setAvailableBookIDs(finalIDs);
    AsyncStorage.setItem("@availablebookids", JSON.stringify(finalIDs));
  };

  const doTestPurchase = () => {
    bPurchasingOrRestoring.current = true;
    setShowLoading(true);

    setTimeout(() => {
      setShowLoading(false);

      Alert.alert("Success", "All books are now available to you!");
      updateAvailableBookIDs([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);
    }, 3000);
  };

  const getSizes = () => {
    if (Platform.isPad) {
      return {
        height: (width / 640) * 200,
        offset: width / 24,
        bottom: width / 18,
        lockWidth: width / 20,
        lockHeight: ((width / 20) * 40) / 28,
      };
    } else {
      if (height < 800) {
        return {
          height: (width / 720) * 200,
          offset: width / 24,
          bottom: width / 16,
          lockWidth: width / 20,
          lockHeight: ((width / 20) * 40) / 28,
        };
      } else {
        return {
          height: (width / 480) * 200,
          offset: width / 24,
          bottom: width / 8,
          lockWidth: width / 20,
          lockHeight: ((width / 20) * 40) / 28,
        };
      }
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
        <Text
          style={{
            fontSize: 30,
            paddingTop: 40,
            color: "#583F3C",
            fontWeight: "bold",
            fontFamily: "Rufina-Bold",
          }}
        >
          Read
        </Text>
        <TouchableOpacity
          style={styles.settings}
          onPress={() => navigation.navigate("Settings")}
          hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
        >
          <MaterialCommunityIcons name="cog" color="#C17C74" size={26} />
        </TouchableOpacity>
      </View>
      <View style={styles.standContainer}>
        <ScrollView
          onScroll={handleScroll}
          scrollEventThrottle={1}
          ref={scrollRef}
        >
          {bookIcons.map((item, index) => (
            <View key={index} style={styles.wrapContainer}>
              <View
                style={[
                  styles.booksContainer,
                  { height: standHeight / 3, paddingHorizontal: width / 10 },
                ]}
              >
                <TouchableOpacity
                  onPress={() => goBook(index * 3)}
                  style={{
                    flex: 1,
                    alignItems: "center",
                  }}
                >
                  <View
                    style={{
                      position: "relative",
                      width: width / 4,
                      height: getSizes().height,
                    }}
                  >
                    <Image
                      source={item[0]}
                      style={{
                        width: "100%",
                        height: "100%",
                        resizeMode: "contain",
                      }}
                    />
                    {globalStore.availableBookIDs.indexOf(index * 3) == -1 && (
                      <Image
                        source={lockIcon}
                        style={{
                          resizeMode: "cover",
                          width: getSizes().lockWidth,
                          height: getSizes().lockHeight,
                          position: "absolute",
                          bottom: getSizes().bottom - 20,
                          left: getSizes().offset,
                        }}
                      />
                    )}
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => goBook(index * 3 + 1)}
                  style={{
                    flex: 1,
                    alignItems: "center",
                  }}
                >
                  <View
                    style={{
                      position: "relative",
                      width: width / 4,
                      height: getSizes().height,
                    }}
                  >
                    <Image
                      source={item[1]}
                      style={{
                        width: "100%",
                        height: "100%",
                        resizeMode: "contain",
                      }}
                    />
                    {globalStore.availableBookIDs.indexOf(index * 3 + 1) ==
                      -1 && (
                      <Image
                        source={lockIcon}
                        style={{
                          resizeMode: "cover",
                          width: getSizes().lockWidth,
                          height: getSizes().lockHeight,
                          position: "absolute",
                          bottom: getSizes().bottom - 20,
                          left: getSizes().offset,
                        }}
                      />
                    )}
                  </View>
                </TouchableOpacity>
                {item.length == 3 ? (
                  <TouchableOpacity
                    onPress={() => goBook(index * 3 + 2)}
                    style={{
                      flex: 1,
                      alignItems: "center",
                    }}
                  >
                    <View
                      style={{
                        position: "relative",
                        width: width / 4,
                        height: getSizes().height,
                      }}
                    >
                      <Image
                        source={item[2]}
                        style={{
                          width: "100%",
                          height: "100%",
                          resizeMode: "contain",
                        }}
                      />
                      {globalStore.availableBookIDs.indexOf(index * 3 + 2) ==
                        -1 && (
                        <Image
                          source={lockIcon}
                          style={{
                            resizeMode: "cover",
                            width: getSizes().lockWidth,
                            height: getSizes().lockHeight,
                            position: "absolute",
                            bottom: getSizes().bottom - 20,
                            left: getSizes().offset,
                          }}
                        />
                      )}
                    </View>
                  </TouchableOpacity>
                ) : (
                  <View
                    style={{
                      width: width / 4,
                      height: getSizes().height,
                      visible: false,
                    }}
                  />
                )}
              </View>
              <Image source={bookStand} style={styles.bookStand} />
            </View>
          ))}
        </ScrollView>
        {showScrollLabel && (
          <View style={styles.scrollAlert}>
            <Text style={styles.scrollAlertText}>Scroll to show more</Text>
          </View>
        )}
      </View>
      {isModalVisible && (
        <PayWall
          isModalVisible={isModalVisible}
          setModalVisible={setModalVisible}
          title={arrPurchaseBookNames[selBookIdx]}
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
    alignItems: "center",
    marginTop: getStatusBarHeight(),
  },
  settings: {
    position: "absolute",
    right: 25,
    top: 25,
  },
  standContainer: {
    flex: 1,
    position: "relative",
  },
  scrollAlert: {
    position: "absolute",
    bottom: 10,
    left: (width - 167) / 2,
    backgroundColor: "white",
    width: 167,
    height: 40,
    borderRadius: 8,
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollAlertText: {
    color: "#9B3763",
    fontWeight: "bold",
    textAlign: "center",
    fontFamily: "Lora-Regular",
    fontSize: 15,
  },
  scrollContainer: {
    flex: 1,
    width: "100%",
  },
  wrapContainer: {
    flex: 1,
    width: "100%",
    position: "relative",
  },
  booksContainer: {
    width: "100%",
    height: "100%",
    flexDirection: "row",
    justifyContent: "center",
    zIndex: 100,
  },
  bookStand: {
    width: "100%",
    position: "absolute",
    bottom: Platform.isPad ? -12 : -18,
    resizeMode: "cover",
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

export default Read;
