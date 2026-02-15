import pkg from 'hardhat';
const { ethers } = pkg;

async function main() {
    // На Hardhat Network аккаунты уже разблокированы и доступны
    const signers = await ethers.getSigners();
    const owner = signers[0];
    const wallet = signers[9]; // Аналог accounts[9] в Truffle

    console.log("Deploying from:", owner.address);
    console.log("Wallet for crowdsale:", wallet.address);

    // 1. Deploy MSTToken
    const MSTToken = await ethers.getContractFactory("MSTToken");
    const mstToken = await MSTToken.deploy("Mastering Solidity Token", "MST", 18);
    await mstToken.waitForDeployment();
    const mstTokenAddress = await mstToken.getAddress();

    // 2. Параметры времени и капа
    const currentTime = Math.floor(Date.now() / 1000);
    const openingTime = currentTime + 60;
    const closingTime = openingTime + (86400 * 90);
    const rate = 1000n; // Используем BigInt
    const cap = BigInt(10000) * (10n ** 18n);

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

    // // 3. Настройка ролей
    // const addMinterTx = await mstToken.addMinter(crowdsaleAddress);
    // await addMinterTx.wait();
    //
    // const renounceTx = await mstToken.renounceMinter();
    // await renounceTx.wait();
    //
    // console.log("--- Deployment Complete ---");
    // console.log("Token:", mstTokenAddress);
    // console.log("Crowdsale:", crowdsaleAddress);

//     // 3. Настройка ролей (AccessControl) для OpenZeppelin (v5.0+)
//     const MINTER_ROLE = ethers.id("MINTER_ROLE"); // Генерирует хеш роли
//     const addMinterTx = await mstToken.grantRole(MINTER_ROLE, crowdsaleAddress);
//     await addMinterTx.wait();
//     console.log("Minter role granted to Crowdsale");
//
// // 4. Owner Renounce Role
//     const renounceTx = await mstToken.renounceRole(MINTER_ROLE, owner.address);
//     await renounceTx.wait();

    // 3. Передаем права владения контракту Crowdsale
    // Это позволит Crowdsale вызывать функцию mint (если она под модификатором onlyOwner)
    console.log("Transferring ownership to Crowdsale...");
    const transferTx = await mstToken.transferOwnership(crowdsaleAddress);
    await transferTx.wait();

    console.log("Ownership transferred successfully");

    // 5. Проверка баланса
    // Допустим, мы хотим проверить баланс кошелька wallet
    const walletBalance = await mstToken.balanceOf(wallet.address);

    // Форматируем из Wei в удобочитаемый вид (MST имеет 18 знаков)
    const formattedBalance = ethers.formatUnits(walletBalance, 18);

    console.log(`Balance of wallet (${wallet.address}): ${formattedBalance} MST`);

    // Если вы хотите проверить общую эмиссию (Total Supply)
    const totalSupply = await mstToken.totalSupply();
    console.log(`Total Supply: ${ethers.formatUnits(totalSupply, 18)} MST`);


    //-------в работе----
//     // 6. Тестовая покупка токенов
//     console.log("\n--- Starting Test Purchase ---");
//
//     // Выбираем покупателя (например, второй аккаунт из списка)
//     const buyer = signers[2];
//     const purchaseAmount = ethers.parseEther("1.0"); // Покупаем на 1 ETH
//
//     // Подключаем покупателя к контракту Crowdsale и отправляем ETH
//     // Предполагаем, что в контракте есть функция buyTokens(address beneficiary)
//     const purchaseTx = await mstCrowdsale.connect(buyer).buyTokens(buyer.address, {
//         value: purchaseAmount
//     });
//
//     console.log(`Buyer ${buyer.address} sending 1 ETH...`);
//     await purchaseTx.wait();
//
//     // 7. Проверка баланса после покупки
//     const buyerTokenBalance = await mstToken.balanceOf(buyer.address);
//     const walletEthBalance = await ethers.provider.getBalance(wallet.address);
//
//     console.log("Purchase successful!");
//     console.log(`Buyer MST Balance: ${ethers.formatUnits(buyerTokenBalance, 18)} MST`);
//     console.log(`Wallet ETH Balance: ${ethers.formatEther(walletEthBalance)} ETH`);
// //---
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
