import AsyncStorage from '@react-native-async-storage/async-storage';
import moment from 'moment';
export const saveUser = async (user) => {
  try {
    const jsonValue = JSON.stringify(user)
    await AsyncStorage.setItem('@userinfo', jsonValue)
  } catch (e) {
    // saving error
  }
}
export const saveToken = async (token) => {
  try {
    await AsyncStorage.setItem('@token', token)
  } catch (e) {
    // saving error
  }
}
export const login = async (email, password) => {
  try {
    const value = await AsyncStorage.getItem('@users')
    console.log("value", value);
    if (value !== null) {
      let vs = JSON.parse(value);
      return vs.find(item => item.email == email && item.password == password)
    }
    return null;
  } catch (e) {
    console.error(e);
    // error reading value
  }
}
export const register = async (user) => {
  try {
    let users = await AsyncStorage.getItem('@users') || "[]";
    users = JSON.parse(users);
    users.push(user);
    await AsyncStorage.setItem('@users', JSON.stringify(users))
  } catch (e) {
    console.error(e);
    // saving error
  }
}

export const saveCalenders = async (list) => {
  try {
    const jsonValue = JSON.stringify(list)
    await AsyncStorage.setItem('@calenders', jsonValue)
  } catch (e) {
    // saving error
  }
}

export const getCalenders = async () => {
  try {
    const value = await AsyncStorage.getItem('@calenders')
    if (value !== null) {
      return JSON.parse(value);
    }
  } catch (e) {
    // error reading value
  }
}

export const clear = async () => {
  try {
    await AsyncStorage.removeItem('@userinfo')
  } catch (e) {
    // saving error
  }
}

export const getUser = async () => {
  try {
    const value = await AsyncStorage.getItem('@userinfo')
    if (value !== null) {
      return JSON.parse(value);
    }
  } catch (e) {
    // error reading value
  }
}


export const getToken = async () => {
  try {
    const value = await AsyncStorage.getItem('@token')
    if (value !== null) {
      return value;
    }
  } catch (e) {
    // error reading value
  }
}




export const querySign = async (email, password) => {
  try {
    const value = await AsyncStorage.getItem('@signs')
    if (value !== null) {
      let vs = JSON.parse(value);
      return vs;
    }
    return [];
  } catch (e) {
    // error reading value
  }
}
export const addSign = async () => {
  try {
    let signs = await AsyncStorage.getItem('@signs') || "[]";
    signs = JSON.parse(signs);
    if (signs.find(item => item === moment().format("YYYY-MM-DD"))) {
      return false;
    }
    signs.push(moment().format("YYYY-MM-DD"));
    await AsyncStorage.setItem('@signs', JSON.stringify(signs))
    return true;
  } catch (e) {
    // saving error
  }
}



export const queryJiankang = async () => {
  try {
    let u = await AsyncStorage.getItem('@userinfo')
    u = JSON.parse(u);
    const value = await AsyncStorage.getItem('@jiankangs')
    if (value !== null) {
      let vs = JSON.parse(value);
      return vs.filter(item => item.userid == u.id);
    }
    return [];
  } catch (e) {
    // error reading value
  }
}
export const addJiankang = async (tiwen, shenti, xinqing) => {
  try {
    console.log("11");
    const value = await AsyncStorage.getItem('@userinfo')
    let u = JSON.parse(value);
    console.log("value", value);

    let list = await AsyncStorage.getItem('@jiankangs') || "[]";

    console.log("list2222", list);

    list = JSON.parse(list);

    console.log("2dadadaa");


    // if (list.find(item => item.time === moment().format("YYYY-MM-DD hh:mm:ss"))) {
    //   return false;
    // }
    console.log("444444", list);
    let obj = {
      tiwen,
      shenti,
      xinqing,
      userid: u.id,
      time: moment().format("YYYY-MM-DD hh:mm:ss")
    };
    console.log(obj);
    list.push(obj);
    await AsyncStorage.setItem('@jiankangs', JSON.stringify(list));
    return true;
  } catch (e) {
    // saving error
  }
}



export const queryYundong = async () => {
  try {
    let u = await AsyncStorage.getItem('@userinfo')
    u = JSON.parse(u);
    const value = await AsyncStorage.getItem('@yundongs')
    if (value !== null) {
      let vs = JSON.parse(value);
      return vs.filter(item => item.userid == u.id);
    }
    return [];
  } catch (e) {
    // error reading value
  }
}
export const addYundong = async (type, shuju) => {
  try {
    console.log("11");
    const value = await AsyncStorage.getItem('@userinfo')
    let u = JSON.parse(value);
    console.log("value", value);

    let list = await AsyncStorage.getItem('@yundongs') || "[]";

    console.log("list2222", list);

    list = JSON.parse(list);

    console.log("2dadadaa");


    if (list.find(item => item.time === moment().format("YYYY-MM-DD hh:mm:ss"))) {
      return false;
    }
    console.log("444444", list);
    let obj = {
      type, shuju,
      userid: u.id,
      time: moment().format("YYYY-MM-DD hh:mm:ss")
    };
    console.log(obj);
    list.push(obj);
    await AsyncStorage.setItem('@yundongs', JSON.stringify(list));
    return true;
  } catch (e) {
    // saving error
  }
}