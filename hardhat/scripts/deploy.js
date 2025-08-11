const hre = require("hardhat");

async function main() {
  console.log("Deploying ClickFluent contract to Fluent Testnet...");
  
  const ClickFluent = await hre.ethers.getContractFactory("ClickFluent");
  const contract = await ClickFluent.deploy();
  
  await contract.waitForDeployment();
  const contractAddress = await contract.getAddress();
  
  console.log("ClickFluent deployed to:", contractAddress);
  console.log("Owner:", await contract.owner());
  console.log("Click fee:", await contract.CLICK_FEE(), "wei (0.0000006 ETH)");
  
  // Đợi một chút để contract được index trên explorer
  console.log("Waiting for contract to be indexed...");
  await new Promise(resolve => setTimeout(resolve, 30000));
  
  // Verify contract
  try {
    console.log("Verifying contract on FluentScan...");
    await hre.run("verify:verify", {
      address: contractAddress,
      constructorArguments: [],
    });
    console.log("Contract verified successfully!");
  } catch (error) {
    console.log("Verification failed:", error.message);
  }
  
  console.log("\n=== CONTRACT INFO ===");
  console.log("Address:", contractAddress);
  console.log("Explorer:", `https://testnet.fluentscan.xyz/address/${contractAddress}`);
  console.log("\n=== UPDATE FRONTEND ===");
  console.log("Update CONTRACT_ADDRESS in frontend/App.js to:", contractAddress);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
