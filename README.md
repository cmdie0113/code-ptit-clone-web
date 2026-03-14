# PTIT Online Judge Clone

Project duoc tach thanh 2 phan:

- `FE/`: giao dien Bootstrap 4.5.0 (CDNJS) + JavaScript module.
- `BE/`: backend Node.js + Express + Socket.io cung cap mock API.

## Stack frontend/backend

- Backend: Node.js, Express, Socket.io.
- UI: Bootstrap 4.5.0.
- JavaScript libs: jQuery 3.5.1, jQuery UI 1.12.1 (tuong thich voi cdnjs), Lodash 4.17.19, Axios.
- Icon font: Font Awesome.
- CDN: cdnjs.

## Chuc nang da co

- Dang nhap bang username/password.
- Luu session bang `localStorage` va `sessionStorage`.
- Bao ve cac trang sau dang nhap.
- Danh sach bai tap co loc va trang thai.
- Trang nop bai co upload file `.cpp`.
- Lich su submissions.
- Bang xep hang.
- Ho so nguoi dung.
- Trang huong dan nop bai.

## Tai khoan demo

- `student01 / 123456`
- `student02 / 123456`
- `coach01 / 123456`

## Chay backend

```bash
cd BE
npm install
npm start
```

Backend mac dinh chay tai [http://localhost:3200](http://localhost:3200).
Ban cung co the mo giao dien truc tiep bang cung origin nay de tranh loi CORS.

## Chay frontend

Frontend duoc serve truc tiep tu backend trong luong chay mac dinh.
Mo web bang [http://localhost:3200](http://localhost:3200) hoac [http://127.0.0.1:3200](http://127.0.0.1:3200).

## API mock chinh

- `POST /api/auth/login`
- `GET /api/auth/session`
- `POST /api/auth/logout`
- `GET /api/problems`
- `GET /api/problems/:id`
- `GET /api/submissions`
- `POST /api/submissions`
- `GET /api/ranking`
- `GET /api/profile`
- `GET /api/guide`
