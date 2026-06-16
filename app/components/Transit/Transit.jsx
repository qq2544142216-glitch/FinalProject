import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { Image, StyleSheet, Text, View, Dimensions, TextInput, Button } from 'react-native';
const windowWidth = Dimensions.get('window').width;
const windowHeight = Dimensions.get('window').height;
import Ionicons from 'react-native-vector-icons/Ionicons';

export default function Transit() {
  return (<View style={styles.container}>
    <View style={styles.transit}>
      <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
        <View>
          <Text style={{ fontSize: 20, fontWeight: "bold", fontStyle: "italic" }}>Transit</Text>
          <Text style={{ color: "#999", marginTop: 10 }}>发送</Text>
        </View>
        <View style={{ flexDirection: "column", }}>
          <View style={{ flexDirection: "row" }}>
            <Ionicons name="refresh-outline" color={"#212121"} style={{ marginRight: 10 }} size={20} />
            <Ionicons name="settings-outline" color={"#212121"} size={20} />
          </View>
          <Text style={{ color: "#333", marginTop: 10 }}>余额:~</Text>
        </View>
      </View>
      <View>
        <View style={styles.rowInput}>
          <View style={styles.rowInputLeft}>
            <Ionicons name="help-outline" style={styles.help} color={"#aaa"} size={20} />
            <Text style={{ fontSize: 16, fontWeight: "bold" }}>选择</Text>
            <Ionicons name="chevron-down-outline" color={"#212121"} size={20} />
          </View>
          <TextInput style={{ fontSize: 16 }} placeholder='转出数量'></TextInput>
        </View>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Text style={{ color: "#888" }}>接受(预估)</Text>
          <Ionicons name="code-outline" style={{ marginLeft: 60, fontWeight: "bold", transform: [{ rotate: "90deg" }] }} color={"#5454ff"} size={25} />
        </View>
        <View style={styles.rowInput}>
          <View style={styles.rowInputLeft}>
            <Ionicons name="help-outline" style={styles.help} color={"#aaa"} size={20} />
            <Text style={{ fontSize: 16, fontWeight: "bold" }}>选择</Text>
            <Ionicons name="chevron-down-outline" color={"#212121"} size={20} />
          </View>
          <TextInput style={{ fontSize: 16 }} placeholder='接受数量'></TextInput>
        </View>
      </View>
      <Button titleStyle={{ height: 50, fontSize: 40 }} title='请先创建或导入钱包'></Button>
      <View style={{ borderColor: "#eee", borderWidth: 1, marginVertical: 10, padding: 10, borderRadius: 10 }}>
        <View style={styles.row}>
          <Text style={styles.rowName}>兑换价格</Text>
          <Text style={styles.rowValue}>-</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowName}>最少接受数量</Text>
          <Text style={styles.rowValue}>-</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowName}>价格滑点</Text>
          <Text style={styles.rowValue}>-</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowName}>价格影响</Text>
          <Text style={styles.rowValue}>-</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowName}>手续费</Text>
          <Text style={styles.rowValue}>-</Text>
        </View>
        <View style={styles.row}>
          <Text style={styles.rowName}>兑换路径</Text>
          <Text style={styles.rowValue}>-</Text>
        </View>
      </View>
    </View>
    <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 30 }}>
      <Text style={{ fontSize: 16, fontWeight: "bold" }}>最近一条记录</Text>
      <Text style={styles.rowName}>更多记录</Text>
    </View>
  </View>);
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 10,
  },
  transit: {
    backgroundColor: "#fff",
    borderColor: "#eee",
    borderWidth: 1,
    marginTop: 50,
    padding: 10,
    borderRadius: 10
  },
  rowInput: {
    backgroundColor: "#f5f5f5",
    padding: 10,
    flexDirection: "row",
    borderRadius: 10,
    marginVertical: 10,
    justifyContent: "space-between"
  },
  rowInputLeft: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 10,
  },
  help: {
    backgroundColor: "#ddeeff",
    borderRadius: 20,
    padding: 5,
    marginRight: 10
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 5
  },
  rowName: {
    color: "#888"
  }
});