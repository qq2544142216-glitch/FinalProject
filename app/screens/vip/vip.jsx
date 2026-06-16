import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  View,
  Dimensions,
  processColor,
  TouchableOpacity,
} from "react-native";
import { ScrollView, Swipeable, TextInput } from "react-native-gesture-handler";
const windowWidth = Dimensions.get("window").width;
const windowHeight = Dimensions.get("window").height;
import * as api from "../../api/api";
import Toast from 'react-native-toast-message';

import { useFocusEffect } from "@react-navigation/native";
import { Portal, Provider ,Modal} from 'react-native-paper';

export default function Draw(props) {
    const [selectItem, setSelectItem] = useState(null);
    const [list, setList] = useState([]);
    const [orderId, setOrderId] = useState(null);

    const [visible, setVisible] = useState(false);

    useEffect(() => {
        init();
    }, []);

    useFocusEffect(
        useCallback(() => {
            init();
            return () => {
            console.log("页面离开了");
            };
        }, [])
    );

    const init = async () => {
        let res = await api.queryRechargePackages();
        setList(res);
    };

    const createOrder = async () => {
        if(selectItem){
            let res = await api.createOrder({
                packageId:selectItem.id
            });
            setOrderId(res.orderId);
            setVisible(true);
        }
        
    };

    const handlePay = async (item) => {
         let res = await api.pay(orderId);
        Toast.show({
            type: 'success',
            text1: 'Pay success',
            text2: 'Order created',
        });
        setVisible(false);
    }

    return (
        <Provider>
        <Portal>
            
        <View style={styles.container}>
        <StatusBar
            animated={false} 
            hidden={false} 
            // color='rgba(255,255,255,255)'
            networkActivityIndicatorVisible={false} 
            showHideTransition={"fade"} 
            backgroundColor="rgba(255,255,255,0)" 
            translucent={true} 
            barStyle={"light-content"} 
        />

        <ScrollView style={{width:"100%",flex:1}}>
            {list.map((item, index) => (
                <TouchableOpacity onPress={()=>{
                    setSelectItem(item);
                }} style={{backgroundColor:selectItem==item? "#000":"#000",margin:10,padding:10,borderRadius:10}}>
                    <View style={{flexDirection:"row",alignItems:"center",marginTop:10}}>
                        <Text style={{flex:1,fontSize:20,color:"#fff"}}>{item.packageName}</Text>
                        <Text style={{color:"#fff",fontSize:16}}>${item.price}</Text>
                    </View>
                    <View style={{flexDirection:"row",alignItems:"center",marginTop:10,justifyContent:"space-between"}}>
                        <Text style={{color:"#fff",fontSize:12,flex:1}}>{item.description}</Text>
                        <View
                            style={{
                            height: 22,
                            width: 22,
                            borderRadius: 11,
                            borderWidth: 2,
                            borderColor: selectItem==item ? '#ffffff' : '#aaa',
                            alignItems: 'center',
                            justifyContent: 'center',
                            marginRight: 8,
                            }}
                        >
                            {/* 内圈 */}
                            {selectItem==item ? (
                            <View
                                style={{
                                height: 12,
                                width: 12,
                                backgroundColor: '#ffffff',
                                borderRadius: 6,
                                }}
                            />
                            ) : null}
                        </View>
                    </View>
                </TouchableOpacity>
            ))}
        </ScrollView>

        <TouchableOpacity onPress={() => {
                createOrder();
                }}>
                <View style={styles.button}>
                    <Text style={{ fontSize: 17, color: "#000000" }}>Confirm</Text>
                </View>
            </TouchableOpacity>
            {selectItem && 
                <Modal
                visible={visible}
                transparent
                animationType="fade"
                onRequestClose={() => setVisible(false)}
            >
                <TouchableOpacity 
                style={styles.mask}
                activeOpacity={1}
                onPress={() => setVisible(false)}
                />

                <View style={styles.modalContent}>
                <Text style={styles.title}>Pay info</Text>

                <View style={styles.row}>
                    <Text style={styles.label}>price：</Text>
                    <Text style={styles.value}>$ {selectItem.price}</Text>
                </View>

                <View style={styles.row}>
                    <Text style={styles.label}>package：</Text>
                    <Text style={styles.value}>{selectItem.packageName}</Text>
                </View>

                <TouchableOpacity style={styles.payBtn} onPress={handlePay}>
                    <Text style={styles.payBtnText}>Pay</Text>
                </TouchableOpacity>
                 <TouchableOpacity style={styles.cancelBtn} onPress={()=>{
                    setVisible(false)
                 }}>
                    <Text style={styles.payBtnText}>cancel</Text>
                </TouchableOpacity>
                </View>
            </Modal>
            }
        </View>
      
        </Portal>
          </Provider>
    );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#333',
    alignItems: 'center',
  },
  button: {
    marginTop: 40,
    width: 300,
    backgroundColor: "#ffff00",
    textAlign: "center",
    borderRadius: 10,
    height: 45,
    alignItems: "center",
    justifyContent: "center"
  },
   openBtn: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  btnText: {
    color: '#fff',
    fontSize: 16,
  },
  mask: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    padding: 20,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  label: {
    color: '#555',
    fontSize: 16,
  },
  value: {
    color: '#222',
    fontSize: 16,
    fontWeight: '600',
  },
  payBtn: {
    marginTop: 20,
    backgroundColor: '#FF5722',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  cancelBtn: {
    marginTop: 20,
    backgroundColor: '#333333',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  payBtnText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
});