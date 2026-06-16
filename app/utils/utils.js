import * as storage from "./storage";

export const jumpLogin = async (push) => {
  let user = await storage.getUser();
  console.log("user2222", user);
  if (!user) {
    push('lrhome', {})
    return true;
  }
  return false;
}