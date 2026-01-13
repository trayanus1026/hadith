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
import PurchaseModal from "../components/PurchaseModal";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import AsyncStorage from "@react-native-community/async-storage";
import rnTextSize, {
  TSFontSpecs,
  TSMeasureResult,
} from "react-native-text-size";
import {
  getStatusBarHeight,
  getBottomSpace,
} from "react-native-iphone-screen-helper";
import {
  checkFav,
  removeFav,
  requestReviewFromFavAmount,
  exceptionHadiths,
  arrBookNames,
  arrBookArabicNames,
} from "../utils";
import { makeHadithImage } from "../utils/ImageProcess";
import Spinner from "react-native-loading-spinner-overlay";
import icon_explain from "../images/icon_explain.png";
import ExplainHadithChat from "./ExplainHadithChat";
import AppContext from "../components/AppContext";
import * as StoreReview from "react-native-store-review";
import PayWall from "./Paywall";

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

function ReadMoreModal({
  isShow,
  hadith,
  dynamicColor,
  closeModal,
  onPressReadInBook,
}) {
  const globalStore = useContext(AppContext);

  const [isPurchaseVisible, setPurchaseVisible] = useState(false);
  const [isModalVisible, setModalVisible] = useState(isShow);
  const [isPaywallVisible, setPaywallVisible] = useState(false);
  const [clickedReadInBook, setClickedReadInBook] = useState(false);

  const [englishSize, setEnglishSize] = useState({ width: 0, height: 0 });
  const [arabicSize, setArabicSize] = useState({ width: 0, height: 0 });
  const [orgEnglishSize, setOrgEnglishSize] = useState({ width: 0, height: 0 });
  const [orgArabicSize, setOrgArabicSize] = useState({ width: 0, height: 0 });
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [scrollEnabled, setScrollEnabled] = useState(false);
  const [showMore, setShowMore] = useState(false);

  const [toggleEnglishMore, setToggleEnglishMore] = useState(false);
  const [toggleArabicMore, setToggleArabicMore] = useState(false);

  const [selectedHadith, setSelectedHadith] = useState(hadith);
  const [generatingShare, setGeneratingShare] = useState(false);
  const [isMounted, setMounted] = useState(false);

  const shareRef = useRef();
  const bottomSheetModalRef = useRef();
  const snapPoints = useMemo(() => [height * 0.8], []);

  const [showLoading, setShowLoading] = useState(false);
  const bPurchasingOrRestoring = useRef(false);

  const toggleModal = () => {
    setModalVisible(!isModalVisible);
    closeModal();
  };

  useEffect(() => {
    setMounted(true);

    return () => {
      setMounted(false);
    };
  }, []);

  useEffect(() => {
    if (!isMounted) {
      return;
    }

    setTimeout(() => {
      if (globalStore.deepLinking == "share" && shareRef) {
        handleShare();
      } else if (globalStore.deepLinking == "fav") {
        handleFav();
      }
      globalStore.setDeepLinking("");
    }, 500);
  }, [isMounted, globalStore.deepLinking]);

  useEffect(() => {
    async function getSize() {
      const newWidth = width - 80;
      const fontSpecs: TSFontSpecs = {
        fontFamily: "Lora-Regular",
        fontSize: 18,
      };

      const sizeOneLine = await rnTextSize.measure({
        text: "Test",
        width: newWidth,
        ...fontSpecs,
      });

      const sizeEnglish = await rnTextSize.measure({
        text: selectedHadith.content,
        width: newWidth,
        ...fontSpecs,
      });
      const sizeArabic = await rnTextSize.measure({
        text: selectedHadith.content_arabic,
        width: newWidth,
        ...fontSpecs,
      });

      if (
        sizeEnglish.height + sizeArabic.height + 320 >
        height - getStatusBarHeight() - getBottomSpace() - 40
      ) {
        let nDiffHeight =
          sizeEnglish.height +
          sizeArabic.height +
          320 -
          (height - getStatusBarHeight() - getBottomSpace() - 40);

        const newEnglishHeight =
          Math.floor(
            (sizeEnglish.height - nDiffHeight / 2) / sizeOneLine.height
          ) * sizeOneLine.height;
        const newArabicHeight =
          Math.floor(
            (sizeArabic.height - nDiffHeight / 2) / sizeOneLine.height
          ) * sizeOneLine.height;

        setScrollEnabled(true);
        setShowMore(true);

        let updatedEnglishHeight = newEnglishHeight - 40;
        let updatedArabicHeight = newArabicHeight - 40;
        if (updatedEnglishHeight < 150) {
          updatedArabicHeight =
            updatedArabicHeight - (150 - updatedEnglishHeight);
          updatedEnglishHeight = 150;
        }
        if (updatedArabicHeight < 150) {
          updatedEnglishHeight =
            updatedEnglishHeight - (150 - updatedArabicHeight);
          updatedArabicHeight = 150;
        }

        setEnglishSize({
          width: sizeEnglish.width,
          height: updatedEnglishHeight,
        });
        setArabicSize({ width: sizeArabic.width, height: updatedArabicHeight });
        setOrgEnglishSize(sizeEnglish);
        setOrgArabicSize(sizeArabic);
        setContainerSize({
          width: newWidth,
          height: newEnglishHeight + newArabicHeight + 320,
        });
      } else {
        setScrollEnabled(false);
        setShowMore(false);

        setEnglishSize(sizeEnglish);
        setArabicSize(sizeArabic);
        setOrgEnglishSize(sizeEnglish);
        setOrgArabicSize(sizeArabic);
        setContainerSize({
          width: newWidth,
          height: sizeEnglish.height + sizeArabic.height + 320,
        });
      }
    }

    getSize();
  }, [selectedHadith]);

  const dismissPurchaseModal = () => {
    setPurchaseVisible(false);
  };

  const forwardBookAfterSuccessfulPaid = () => {
    setPurchaseVisible(false);
    onPressReadInBook(selectedHadith);
  };

  const checkBookAvailable = () => {
    setClickedReadInBook(true);

    if (globalStore.availableBookIDs.indexOf(selectedHadith.bid) == -1) {
      setTimeout(() => setPaywallVisible(true), 300);
    } else {
      onPressReadInBook(selectedHadith);
    }
  };

  const readMoreHadith = (isEnglish = true) => {
    if (isEnglish) {
      setToggleEnglishMore(!toggleEnglishMore);
    } else {
      setToggleArabicMore(!toggleArabicMore);
    }
  };

  const getColors = () => {
    if (dynamicColor) {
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
    } else {
      return {
        bg: "#FFCA9C",
        content: "#7A274C",
        footer: "#C35960",
        readColor: "rgba(195, 89, 96, .22)",
      };
    }
  };

  let { bg, content, footer, readColor } = getColors();

  const handleShare = (e = null) => {
    ActionSheetIOS.showActionSheetWithOptions(
      {
        title: "Which option do you want for sharing hadith?",
        options: ["Text", "Image", "Cancel"],
        destructiveButtonIndex: 2,
        cancelButtonIndex: 2,
        anchor: e
          ? Number(e.nativeEvent.target)
          : findNodeHandle(shareRef.current),
      },
      (buttonIndex) => {
        if (buttonIndex === 2) {
          // cancel action
        } else if (buttonIndex === 0) {
          shareInText();
        } else if (buttonIndex === 1) {
          shareInImage();
        }
      }
    );
  };

  const shareInText = async () => {
    let bookTitle = arrBookNames[selectedHadith.bid];
    let shareMsg = `${bookTitle}\nBk ${selectedHadith.book}.${selectedHadith.number}\n${selectedHadith.content}`;

    try {
      const result = await Share.share({
        subject: "",
        message: shareMsg,
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // shared with activity type of result.activityType
        } else {
          // shared
        }
      } else if (result.action === Share.dismissedAction) {
        // dismissed
      }
    } catch (error) {
      alert(error.message);
    }
  };

  const shareInImage = () => {
    let bookTitle = arrBookNames[selectedHadith.bid];
    let fullIndex = `${bookTitle}, Bk ${selectedHadith.book}.${selectedHadith.number}`;

    setGeneratingShare(true);
    setTimeout(() => {
      makeHadithImage(fullIndex, selectedHadith.content)
        .then((finalImage) => {
          setGeneratingShare(false);

          setTimeout(async () => {
            try {
              const result = await Share.share({
                subject: fullIndex,
                url: finalImage,
              });

              if (result.action === Share.sharedAction) {
                if (result.activityType) {
                  // shared with activity type of result.activityType
                } else {
                  // shared
                }
              } else if (result.action === Share.dismissedAction) {
                // dismissed
              }
            } catch (error) {
              alert(error.message);
            }
          }, 300);
        })
        .catch((err) => {
          Alert.alert("Error", "Failed to share image!");
        });
    }, 300);
  };

  const handleTweet = () => {
    setToggleArabicMore(false);
    setToggleEnglishMore(false);

    setTimeout(() => {
      while (true) {
        //generate random hadith
        let nRandom = Math.floor(
          Math.random() * globalStore.availableBookIDs.length
        );

        let bookNo = globalStore.availableBookIDs[nRandom];
        let subBookRandom = Math.floor(
          Math.random() * globalStore.totalHadiths[bookNo].list.length
        );

        let { book, volume, name } =
          globalStore.totalHadiths[bookNo].list[subBookRandom];
        let randomPageIdx = Math.floor(
          Math.random() * globalStore.totalHadiths[bookNo].contents[name].length
        );

        let selectedContent =
          globalStore.totalHadiths[bookNo].contents[name][randomPageIdx];
        let randomDailyHadith = {
          volume: selectedContent.volume,
          book: selectedContent.book,
          content: selectedContent.content,
          content_arabic: selectedContent.content_arabic,
          number: selectedContent.number,
          bid: bookNo,
        };
        const strHadithID = `${bookNo}.${randomDailyHadith.book}.${randomDailyHadith.number}`;
        if (exceptionHadiths.indexOf(strHadithID) == -1) {
          setSelectedHadith(randomDailyHadith);
          break;
        }
      }
    }, 300);
  };

  const handleFav = () => {
    globalStore.setFavHadiths((prevState) => {
      let newState = [];
      if (checkFav(prevState, selectedHadith)) {
        newState = removeFav(prevState, selectedHadith);
      } else {
        newState = [selectedHadith, ...prevState];

        if (
          requestReviewFromFavAmount(
            globalStore.favCounter,
            selectedHadith,
            globalStore.setFavCounter
          )
        ) {
          StoreReview.requestReview();
        }
      }

      AsyncStorage.setItem("@favorites", JSON.stringify(newState));

      return newState;
    });
  };

  const goExplainHadithChat = () => {
    setClickedReadInBook(false);

    if (
      globalStore.firstTimeExplainHadith ||
      globalStore.availableExplainHadith
    ) {
      bottomSheetModalRef.current.show();
    } else {
      setTimeout(() => setPaywallVisible(true), 300);
    }
  };

  const callbackPurchaseBook = (bPurchaseAll = false) => {
    setPaywallVisible(false);

    setTimeout(() => {
      if (bPurchaseAll) {
        purchaseBooks(-1, IAP.ALL_BOOKS);
      } else {
        if (selectedHadith.bid == 1) {
          purchaseBooks(selectedHadith.bid, IAP.MUSLIM);
        } else if (selectedHadith.bid == 2) {
          purchaseBooks(selectedHadith.bid, IAP.TIRMIDHI);
        } else if (selectedHadith.bid == 3) {
          purchaseBooks(selectedHadith.bid, IAP.TIRMIDHI);
        } else if (selectedHadith.bid == 4) {
          purchaseBooks(selectedHadith.bid, IAP.NASAI);
        } else if (selectedHadith.bid == 5) {
          purchaseBooks(selectedHadith.bid, IAP.MAJAH);
        } else if (selectedHadith.bid == 6) {
          purchaseBooks(selectedHadith.bid, IAP.AHMAD);
        } else if (selectedHadith.bid == 7) {
          purchaseBooks(selectedHadith.bid, IAP.FORTY);
        } else if (selectedHadith.bid == 8) {
          purchaseBooks(selectedHadith.bid, IAP.SALIHIN);
        } else if (selectedHadith.bid == 9) {
          purchaseBooks(selectedHadith.bid, IAP.MALIK);
        } else if (selectedHadith.bid == 10) {
          purchaseBooks(selectedHadith.bid, IAP.MASABIH);
        } else if (selectedHadith.bid == 11) {
          purchaseBooks(selectedHadith.bid, IAP.ADAB);
        } else if (selectedHadith.bid == 12) {
          purchaseBooks(selectedHadith.bid, IAP.MUHAMMADIYAH);
        } else if (selectedHadith.bid == 13) {
          purchaseBooks(selectedHadith.bid, IAP.MARAM);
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
                  }

                  clickedReadInBook && forwardBookAfterSuccessfulPaid();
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
    setPaywallVisible(false);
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

  const updateAvailableBookIDs = async (bookIDs) => {
    const uniqueIDs = Array.from(
      new Set([...globalStore.availableBookIDs, ...bookIDs])
    );
    const finalIDs = uniqueIDs.sort((a, b) => a - b);

    globalStore.setAvailableBookIDs(finalIDs);
    AsyncStorage.setItem("@availablebookids", JSON.stringify(finalIDs));
  };

  const closeExplainHadithChat = () => {
    bottomSheetModalRef.current.close();
  };

  return (
    <BottomSheetModalProvider>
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
        <Spinner
          visible={generatingShare}
          textContent="Generating..."
          textStyle={styles.spinnerTextStyle}
        />
        <Spinner
          visible={showLoading}
          textContent={
            bPurchasingOrRestoring.current
              ? "Purchasing..."
              : "Restoring purchases..."
          }
          textStyle={styles.spinnerTextStyle}
        />
        <View
          style={[
            styles.container,
            { backgroundColor: bg, height: containerSize.height },
          ]}
        >
          <View style={styles.innerContainer}>
            <View style={styles.header}>
              <TouchableOpacity
                onPress={toggleModal}
                style={{ position: "absolute", right: 0, top: 10 }}
                hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
              >
                <MaterialCommunityIcons name="close" color={footer} size={20} />
              </TouchableOpacity>
            </View>

            <View
              style={[styles.middle, { height: containerSize.height - 120 }]}
            >
              <ScrollView scrollEnabled={toggleArabicMore || toggleEnglishMore}>
                <ScrollView
                  style={{
                    height: toggleArabicMore
                      ? orgArabicSize.height
                      : arabicSize.height,
                  }}
                  scrollEnabled={false}
                  scrollIndicatorInsets={{
                    top: 0,
                    left: 0,
                    bottom: 0,
                    right: -5,
                  }}
                >
                  <Text
                    style={[
                      styles.content,
                      { color: content, textAlign: "right" },
                    ]}
                  >
                    {selectedHadith.content_arabic}
                  </Text>
                </ScrollView>
                {showMore && (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "flex-end",
                      marginTop: 20,
                    }}
                  >
                    <TouchableOpacity
                      style={[
                        styles.btnReadMore,
                        { backgroundColor: readColor },
                      ]}
                      hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
                      onPress={() => readMoreHadith(false)}
                    >
                      <Text style={[styles.txtReadMore, { color: content }]}>
                        {toggleArabicMore ? "less" : "..."}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
                <Text
                  style={[
                    styles.agende,
                    { color: content, textAlign: "right" },
                  ]}
                >
                  {arrBookArabicNames[selectedHadith.bid]}
                </Text>

                <View
                  style={{
                    height: 1,
                    backgroundColor: readColor,
                    marginTop: 20,
                    marginBottom: 20,
                  }}
                />

                <ScrollView
                  style={{
                    height: toggleEnglishMore
                      ? orgEnglishSize.height
                      : englishSize.height,
                  }}
                  scrollEnabled={false}
                  scrollIndicatorInsets={{
                    top: 0,
                    left: 0,
                    bottom: 0,
                    right: -5,
                  }}
                >
                  <Text style={[styles.content, { color: content }]}>
                    {selectedHadith.content}
                  </Text>
                </ScrollView>
                {showMore && (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "flex-start",
                      marginTop: 20,
                    }}
                  >
                    <TouchableOpacity
                      style={[
                        styles.btnReadMore,
                        { backgroundColor: readColor },
                      ]}
                      hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
                      onPress={readMoreHadith}
                    >
                      <Text style={[styles.txtReadMore, { color: content }]}>
                        {toggleEnglishMore ? "less" : "..."}
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
                <Text style={[styles.agende, { color: content }]}>
                  {arrBookNames[selectedHadith.bid]}
                </Text>
              </ScrollView>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <TouchableOpacity
                  style={[
                    styles.btnReadInBook,
                    {
                      backgroundColor: readColor,
                      width: 150,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                    },
                  ]}
                  hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
                  onPress={goExplainHadithChat}
                >
                  <MaterialCommunityIcons
                    name="chat"
                    color={content}
                    size={12}
                  />
                  <Text style={[styles.txtReadInBook, { color: content }]}>
                    Explain hadith
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.btnReadInBook, { backgroundColor: readColor }]}
                  hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
                  onPress={checkBookAvailable}
                >
                  <Text style={[styles.txtReadInBook, { color: content }]}>
                    Read in Book
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={[styles.footer, { backgroundColor: footer }]}>
              <View style={styles.subfooter}>
                <TouchableOpacity
                  ref={shareRef}
                  onPress={handleShare}
                  hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
                >
                  <MaterialCommunityIcons
                    name="share-variant"
                    color="white"
                    size={32}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleFav}
                  style={{ marginLeft: 50, marginRight: 45 }}
                  hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
                >
                  <MaterialCommunityIcons
                    name="heart"
                    color={
                      checkFav(globalStore.favHadiths, selectedHadith)
                        ? "#A91F5B"
                        : "white"
                    }
                    size={32}
                  />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={handleTweet}
                  hitSlop={{ top: 25, left: 25, right: 25, bottom: 25 }}
                >
                  <MaterialCommunityIcons
                    name="repeat"
                    color="white"
                    size={32}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {isPurchaseVisible && (
          <PurchaseModal
            bookIdx={selectedHadith.bid}
            closeModal={dismissPurchaseModal}
            successfulPaid={forwardBookAfterSuccessfulPaid}
          />
        )}

        {isPaywallVisible && (
          <PayWall
            isModalVisible={isPaywallVisible}
            setModalVisible={setPaywallVisible}
            title={
              globalStore.availableBookIDs.indexOf(selectedHadith.bid) == -1
                ? arrPurchaseBookNames[selectedHadith.bid]
                : ""
            }
            purchaseBook={callbackPurchaseBook}
            onlyAllPurchase={
              globalStore.availableBookIDs.indexOf(selectedHadith.bid) == -1
                ? false
                : true
            }
            restorePurchase={callbackRestorePurchase}
          />
        )}
        <BottomSheet
          draggable={false}
          ref={bottomSheetModalRef}
          height={height * 0.8}
        >
          <ExplainHadithChat
            startQuestion={"Explain the hadith"}
            hadith={selectedHadith}
            onCloseBottomSheet={closeExplainHadithChat}
          />
        </BottomSheet>
      </Modal>
    </BottomSheetModalProvider>
  );
}

const styles = StyleSheet.create({
  modal: {
    alignItems: "center",
    justifyContent: "center",
  },
  spinnerTextStyle: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
    fontFamily: "Lora-Regular",
    fontSize: 20,
    marginBottom: 40,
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
    position: "relative",
    flexDirection: "row",
    justifyContent: "space-between",
    marginLeft: 20,
    marginRight: 20,
    height: 40,
  },
  middle: {
    marginLeft: 20,
    marginRight: 20,
  },
  footer: {
    width: "100%",
    height: 60,
    backgroundColor: "#828BE8",
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    bottom: 0,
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
  btnReadInBook: {
    width: 124,
    marginTop: 20,
    paddingVertical: 4,
    paddingHorizontal: 16,
    borderRadius: 9,
    backgroundColor: "rgba(130, 139, 232, .31)",
  },
  txtReadInBook: {
    fontSize: 15,
    color: "white",
    fontFamily: "Lora-Regular",
  },
  btnReadMore: {
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 12,
    height: 26,
    borderRadius: 8,
  },
  txtReadMore: {
    fontSize: 15,
    color: "white",
    fontFamily: "Lora-Regular",
  },
  content: {
    fontSize: 18,
    color: "#29318B",
    textAlign: "left",
    backgroundColor: "transparent",
    fontFamily: "Lora-Regular",
  },
  agende: {
    fontSize: 20,
    fontFamily: "Rufina-Bold",
    marginTop: 20,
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

export default ReadMoreModal;
