# Fluent Testnet ClickFluent DApp

Web dApp cho phép user click và tốn phí gas + 0.0000006 ETH, owner có thể rút tiền, hiển thị bảng xếp hạng.

## Cấu trúc dự án
```
clickfluent/
├── contracts/           # Smart contract Solidity
├── hardhat/            # Deploy và verify scripts
├── frontend/           # React frontend
└── package.json        # Root dependencies
```

## Cài đặt
```bash
npm install
```

## Deploy contract lên Fluent Testnet

### Bước 1: Chuẩn bị ví
1. Thêm Fluent Testnet vào MetaMask:
   - Network Name: Fluent Testnet
   - RPC URL: https://rpc.testnet.fluent.xyz/
   - Chain ID: 20994
   - Symbol: ETH
   - Explorer: https://testnet.fluentscan.xyz/

2. Lấy ETH testnet từ faucet: https://testnet.gblend.xyz/

### Bước 2: Deploy
```bash
cd hardhat
PRIVATE_KEY=your_wallet_private_key npm run deploy
```

Hoặc:
```bash
cd hardhat
set PRIVATE_KEY=your_wallet_private_key
npx hardhat run scripts/deploy.js --network fluent
```

### Bước 3: Cập nhật frontend
Copy địa chỉ contract sau khi deploy và cập nhật vào `frontend/App.js`:
```javascript
const CONTRACT_ADDRESS = "0x..."; // Địa chỉ contract vừa deploy
```

### Bước 4: Chạy frontend
```bash
cd frontend
npm start
```

## Tính năng
- ✅ User click tốn 0.0000006 ETH + gas fee
- ✅ Hiển thị tổng số lần click của tất cả user
- ✅ Hiển thị số lần bạn đã click
- ✅ Bảng xếp hạng người click nhiều nhất
- ✅ Owner có thể rút toàn bộ ETH trong contract
- ✅ Contract tự động verify trên FluentScan

## Networks
- **Fluent Testnet**: Chain ID 20994
- **RPC**: https://rpc.testnet.fluent.xyz/
- **Explorer**: https://testnet.fluentscan.xyz/
- **Faucet**: https://testnet.gblend.xyz/
