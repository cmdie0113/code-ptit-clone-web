const currentProtocol = window.location.protocol === "https:" ? "https:" : "http:";
const currentHost = window.location.hostname || "localhost";

export const API_BASE_URLS = [
  `${window.location.origin}/api`,
  `${currentProtocol}//localhost:3200/api`,
  `${currentProtocol}//127.0.0.1:3200/api`,
  `${currentProtocol}//${currentHost}:3200/api`
].filter((value, index, array) => array.indexOf(value) === index);

export const STORAGE_KEYS = {
  token: "oj_token",
  user: "oj_user",
  session: "oj_session"
};
