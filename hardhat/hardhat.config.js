require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.20",
  networks: {
    fluent: {
      url: "https://rpc.testnet.fluent.xyz/",
      chainId: 20994,
      accounts: process.env.PRIVATE_KEY ? [process.env.PRIVATE_KEY] : [],
      gasPrice: 20000000000, // 20 gwei
      gas: 6000000
    }
  },
  etherscan: {
    apiKey: {
      fluent: "dummy" // FluentScan không cần API key
    },
    customChains: [
      {
        network: "fluent",
        chainId: 20994,
        urls: {
          apiURL: "https://testnet.fluentscan.xyz/api",
          browserURL: "https://testnet.fluentscan.xyz"
        }
      }
    ]
  }
};
