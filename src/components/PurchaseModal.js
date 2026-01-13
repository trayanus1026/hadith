import React, { useState, useEffect, useContext, useRef } from "react";
import {
  Alert,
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
  Platform,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import Modal from "react-native-modal";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import AsyncStorage from "@react-native-community/async-storage";
import rnTextSize, { TSFontSpecs } from "react-native-text-size";
import {
  checkFav,
  removeFav,
  requestReviewFromFavAmount,
  exceptionHadiths,
  arrBookNames,
  IAP,
  FULL_IAPS_PACK,
  makeAvailableBooksIDsFromIAP,
} from "../utils";

import AppContext from "../components/AppContext";
import * as StoreReview from "react-native-store-review";
import Spinner from "react-native-loading-spinner-overlay";

import { NativeModules } from "react-native";
const { InAppUtils } = NativeModules;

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

const { width, height } = Dimensions.get("window");

function PurchaseModal({ bookIdx, closeModal, successfulPaid }) {
  const globalStore = useContext(AppContext);

  const [isModalVisible, setModalVisible] = useState(true);
  const [showLoading, setShowLoading] = useState(false);

  const bPurchasingOrRestoring = useRef(false);

  const toggleModal = () => {
    setModalVisible(!isModalVisible);
    closeModal();
  };

  const getBookThumbnail = () => {
    if (bookIdx == 0) {
      return bookThumbnail1;
    } else if (bookIdx == 1) {
      return bookThumbnail2;
    } else if (bookIdx == 2) {
      return bookThumbnail3;
    } else if (bookIdx == 3) {
      return bookThumbnail4;
    } else if (bookIdx == 4) {
      return bookThumbnail5;
    } else if (bookIdx == 5) {
      return bookThumbnail6;
    } else if (bookIdx == 6) {
      return bookThumbnail7;
    } else if (bookIdx == 7) {
      return bookThumbnail8;
    } else if (bookIdx == 8) {
      return bookThumbnail9;
    } else if (bookIdx == 9) {
      return bookThumbnail10;
    } else if (bookIdx == 10) {
      return bookThumbnail11;
    } else if (bookIdx == 11) {
      return bookThumbnail12;
    } else if (bookIdx == 12) {
      return bookThumbnail13;
    } else if (bookIdx == 13) {
      return bookThumbnail14;
    }
  };

  const getColors = () => {
    var today = new Date();
    var curHr = today.getHours();

    if (curHr < 12) {
      return {
        bg: "#D2D2FD",
        content: "#29318B",
        footer: "#828BE8",
        readColor: "rgba(130, 139, 232, .31)",
      };
    } else if (curHr < 18) {
      return {
        bg: "#FFCA9C",
        content: "#7A274C",
        footer: "#C35960",
        readColor: "rgba(195, 89, 96, .22)",
      };
    } else {
      return {
        bg: "#D8B6FF",
        content: "#3F116B",
        footer: "#7C41C4",
        readColor: "rgba(111, 54, 176, .18)",
      };
    }
  };

  let { bg, content, footer, readColor } = getColors();

  const getSizes = () => {
    if (Platform.isPad) {
      if (width > 1000) {
        return {
          height: 316,
          offset: 80,
          bottom: 96,
          lockWidth: 56,
          lockHeight: 80,
        };
      } else if (width > 800) {
        return {
          height: 260,
          offset: 60,
          bottom: 96,
          lockWidth: 56,
          lockHeight: 80,
        };
      } else {
        return {
          height: 210,
          offset: 60,
          bottom: 96,
          lockWidth: 56,
          lockHeight: 80,
        };
      }
    } else {
      if (width >= 414) {
        if (height > 750) {
          return {
            height: 176,
            offset: 20,
            bottom: 46,
            lockWidth: 28,
            lockHeight: 40,
          };
        } else {
          return {
            height: 132,
            offset: 28,
            bottom: 46,
            lockWidth: 28,
            lockHeight: 40,
          };
        }
      } else {
        if (height < 670) {
          return {
            height: 110,
            offset: 28,
            bottom: 44,
            lockWidth: 28,
            lockHeight: 40,
          };
        } else {
          return {
            height: (163 * height) / 930,
            offset: (20 * 930) / height,
            bottom: 46,
            lockWidth: 28,
            lockHeight: 40,
          };
        }
      }
    }
  };

  const tappedUnlockOne = () => {
    if (bookIdx == 1) {
      purchaseBooks(bookIdx, IAP.MUSLIM);
    } else if (bookIdx == 2) {
      purchaseBooks(bookIdx, IAP.TIRMIDHI);
    } else if (bookIdx == 3) {
      purchaseBooks(bookIdx, IAP.TIRMIDHI);
    } else if (bookIdx == 4) {
      purchaseBooks(bookIdx, IAP.NASAI);
    } else if (bookIdx == 5) {
      purchaseBooks(bookIdx, IAP.MAJAH);
    } else if (bookIdx == 6) {
      purchaseBooks(bookIdx, IAP.AHMAD);
    } else if (bookIdx == 7) {
      purchaseBooks(bookIdx, IAP.FORTY);
    } else if (bookIdx == 8) {
      purchaseBooks(bookIdx, IAP.SALIHIN);
    } else if (bookIdx == 9) {
      purchaseBooks(bookIdx, IAP.MALIK);
    } else if (bookIdx == 10) {
      purchaseBooks(bookIdx, IAP.MASABIH);
    } else if (bookIdx == 11) {
      purchaseBooks(bookIdx, IAP.ADAB);
    } else if (bookIdx == 12) {
      purchaseBooks(bookIdx, IAP.MUHAMMADIYAH);
    } else if (bookIdx == 13) {
      purchaseBooks(bookIdx, IAP.MARAM);
    }
  };

  const tappedUnlockAll = () => {
    purchaseBooks(-1, IAP.ALL_BOOKS);
  };

  const doTestPurchase = () => {
    bPurchasingOrRestoring.current = true;
    setShowLoading(true);

    setTimeout(() => {
      setShowLoading(false);

      Alert.alert("Success", "All books are now available to you!");
      updateAvailableBookIDs([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13]);

      successfulPaid();
    }, 3000);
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
                    //Alert.alert('Success', 'All books are now available to you!');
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
                  }

                  successfulPaid();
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

  return (
    <Modal
      isVisible={isModalVisible}
      style={styles.modal}
      animationIn="zoomInDown"
      animationOut="zoomOutUp"
      animationInTiming={600}
      animationOutTiming={600}
      backdropTransitionInTiming={600}
      backdropTransitionOutTiming={600}
    >
      {showLoading && (
        <Spinner
          visible={true}
          textContent={
            bPurchasingOrRestoring.current
              ? "Purchasing..."
              : "Restoring purchases..."
          }
          textStyle={styles.spinnerTextStyle}
        />
      )}

      <View
        style={[
          styles.container,
          {
            backgroundColor: bg,
            height: getSizes().height + (Platform.isPad ? 480 : 400),
          },
        ]}
      >
        <View style={styles.innerContainer}>
          <View style={styles.header}>
            <Text
              style={[styles.content, { marginTop: 10, color: content }]}
            ></Text>
            <TouchableOpacity
              onPress={toggleModal}
              hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
            >
              <MaterialCommunityIcons name="close" color={footer} size={20} />
            </TouchableOpacity>
          </View>

          <View style={styles.middle}>
            <View style={styles.booksContainer}>
              <Image
                source={getBookThumbnail()}
                style={{
                  width: width / 3,
                  height: getSizes().height,
                  resizeMode: "contain",
                }}
              />
              <Image
                source={lockIcon}
                style={{
                  resizeMode: "cover",
                  width: getSizes().lockWidth,
                  height: getSizes().lockHeight,
                  bottom: getSizes().bottom,
                  left: getSizes().offset,
                }}
              />
            </View>
            <Text style={[styles.content, { color: content }]}>
              Unlock {arrBookNames[bookIdx]} to {"\n"}read Hadith in book.
            </Text>
          </View>

          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.btnReadMore, { backgroundColor: footer }]}
              onPress={tappedUnlockOne}
              hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
            >
              <View style={styles.buttonGroup}>
                <Text style={styles.txtReadMore}>
                  Unlock {arrBookNames[bookIdx]}
                </Text>
                <Text style={[styles.txtReadMore, { fontSize: 18 }]}>
                  $0.99
                </Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btnReadMore, { backgroundColor: footer }]}
              onPress={tappedUnlockAll}
              hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
            >
              <View style={styles.buttonGroup}>
                <Text style={styles.txtReadMore}>
                  Unlock All books + Hadith explainer
                </Text>
                <Text style={[styles.txtReadMore, { fontSize: 18 }]}>
                  $4.99
                </Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.btnReadMore, { backgroundColor: footer }]}
              onPress={restorePurchase}
              hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
            >
              <View style={styles.buttonGroup}>
                <Text style={styles.txtReadMore}>Restore Purchase</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modal: {
    alignItems: "center",
    justifyContent: "center",
  },
  container: {
    backgroundColor: "#D2D2FD",
    height: 0,
    width: width - 40,
    borderRadius: 10,
  },
  innerContainer: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginLeft: 20,
    marginRight: 20,
    marginTop: 20,
  },
  booksContainer: {
    zIndex: 100,
    marginLeft: width / 3 - 40,
  },
  middle: {
    marginLeft: 20,
    marginRight: 20,
  },
  footer: {
    width: "100%",
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    bottom: 20,
    position: "absolute",
  },
  subfooter: {
    height: 60,
    marginLeft: 40,
    marginRight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  buttonGroup: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  btnReadMore: {
    width: width - 80,
    marginTop: 20,
    paddingVertical: 4,
    paddingHorizontal: 16,
    borderRadius: 4,
    height: 65,
  },
  txtReadMore: {
    fontSize: 15,
    color: "white",
    fontFamily: "Lora-Regular",
  },
  content: {
    fontSize: 18,
    color: "#29318B",
    textAlign: "center",
    fontFamily: "Lora-Regular",
    lineHeight: 29,
    marginTop: -16,
  },
  agende: {
    fontSize: 20,
    fontFamily: "Rufina-Bold",
    marginTop: 30,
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

export default PurchaseModal;
