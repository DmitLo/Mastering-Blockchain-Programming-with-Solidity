import pkg from 'hardhat';
const { ethers } = pkg;

async function main() {
    // Получаем аккаунты (аналог accounts в Truffle)
    const [owner, ...accounts] = await ethers.getSigners();
    const wallet = accounts[8]; // Аккаунт 9 в массиве (индекс 8)

    console.log("Deploying contracts with the account:", owner.address);

    // 1. Deploy MSTToken
    const MSTToken = await ethers.getContractFactory("MSTToken");
    const mstToken = await MSTToken.deploy("Mastering Solidity Token", "MST", 18);
    await mstToken.waitForDeployment();
    const mstTokenAddress = await mstToken.getAddress();
    console.log("MSTToken deployed to:", mstTokenAddress);

    // 2. Подготовка параметров для MSTCrowdsale
    const currentTimeInSeconds = Math.floor(Date.now() / 1000);
    const oneDayInSeconds = 86400;
    const openingTime = currentTimeInSeconds + 60;
    const closingTime = openingTime + (oneDayInSeconds * 90);
    const rate = 1000;

    // В Ethers/JS используем BigInt для больших чисел (аналог BigNumber)
    const cap = BigInt(10000) * BigInt(10) ** BigInt(18);

    // Deploy MSTCrowdsale
    const MSTCrowdsale = await ethers.getContractFactory("MSTCrowdsale");
    const mstCrowdsale = await MSTCrowdsale.deploy(
        rate,
        wallet.address,
        mstTokenAddress,
        openingTime,
        closingTime,
        cap
    );
    await mstCrowdsale.waitForDeployment();
    const crowdsaleAddress = await mstCrowdsale.getAddress();
    console.log("MSTCrowdsale deployed to:", crowdsaleAddress);

    // 3. Owner Adds MinterRole for MSTCrowdsale
    // В Hardhat объект контракта уже доступен после deploy
    const addMinterTx = await mstToken.addMinter(crowdsaleAddress);
    await addMinterTx.wait();
    console.log("Minter role added to Crowdsale");

    // 4. Owner Renounce Minter
    const renounceTx = await mstToken.renounceMinter();
    await renounceTx.wait();
    console.log("Owner renounced minter role");
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
