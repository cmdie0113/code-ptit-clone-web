import { API_BASE_URLS, STORAGE_KEYS } from "./config.js";

let socketInstance = null;
let connectPromise = null;

function getToken() {
  return localStorage.getItem(STORAGE_KEYS.token);
}

function getSocketOrigins() {
  const origins = API_BASE_URLS.map((baseUrl) => baseUrl.replace(/\/api\/?$/, ""));
  return origins.filter((value, index, array) => array.indexOf(value) === index);
}

function authJoin(socket) {
  const token = getToken();
  if (!token) {
    return;
  }

  socket.emit("auth:join", { token });
}

function connectOrigin(origin) {
  return new Promise((resolve, reject) => {
    const socket = window.io(origin, {
      transports: ["websocket", "polling"],
      timeout: 4000,
      reconnection: true
    });

    const onConnect = () => {
      cleanup();
      resolve(socket);
    };

    const onConnectError = (error) => {
      cleanup();
      socket.close();
      reject(error);
    };

    const cleanup = () => {
      socket.off("connect", onConnect);
      socket.off("connect_error", onConnectError);
    };

    socket.once("connect", onConnect);
    socket.once("connect_error", onConnectError);
  });
}

async function ensureSocket() {
  if (socketInstance?.connected) {
    return socketInstance;
  }

  if (connectPromise) {
    return connectPromise;
  }

  if (typeof window.io !== "function") {
    throw new Error("Khong tim thay Socket.io client tren frontend.");
  }

  connectPromise = (async () => {
    const origins = getSocketOrigins();
    let lastError = null;

    for (const origin of origins) {
      try {
        const socket = await connectOrigin(origin);
        socketInstance = socket;
        authJoin(socketInstance);
        connectPromise = null;
        return socketInstance;
      } catch (error) {
        lastError = error;
      }
    }

    connectPromise = null;
    throw lastError || new Error("Khong the ket noi Socket.io server.");
  })();

  return connectPromise;
}

export async function subscribeSubmissionCreated(handler) {
  const socket = await ensureSocket();
  socket.off("submission:created", handler);
  socket.on("submission:created", handler);
  authJoin(socket);

  return () => {
    socket.off("submission:created", handler);
  };
}
