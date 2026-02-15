import {expect} from "chai";
import pkg1 from "hardhat";
import {time} from "@nomicfoundation/hardhat-toolbox/network-helpers.js";

const {ethers} = pkg1;

describe('as TimedCrowdsale', async function () {
    let mstCrowdsale, mstToken;
    let owner, user1, user2, other, wallet;

    beforeEach(async function () {
        [owner, user1, user2, other, wallet] = await ethers.getSigners();

        // Деплой токена
        const MSTTokenFactory = await ethers.getContractFactory("MSTToken");
        mstToken = await MSTTokenFactory.deploy("MSTTest Token", "MST", 18);
        // В ethers v6 используем .target, в v5 — .address
        const tokenAddress = mstToken.target || mstToken.address;
        //const tokenAddress = await mstToken.getAddress();

        //Подготавливаем все 6 аргументов
        //например, 1000 токенов за 1 ETH
        const rate = 1000n;
        const walletAddress = wallet.address;
        //Время (текущее + 1 день, чтобы тест не упал из-за задержки блока)
        const openingTime = (await time.latest()) + time.duration.days(1);
        const closingTime = openingTime + time.duration.weeks(1);
        // Кап (максимальная цель), например 100 ETH
        const cap = ethers.parseEther("100");


        // Деплой Crowdsale (строго по списку аргументов)
        const Crowdsale = await ethers.getContractFactory("MSTCrowdsale");
        //console.log("Args:", rate, walletAddress, tokenAddress, openingTime, closingTime, cap);

        mstCrowdsale = await Crowdsale.deploy(
            rate,            // uint256 _rate
            walletAddress,  // address payable _wallet
            tokenAddress,    // ERC20 _token
            openingTime,     // uint256 _openingTime
            closingTime,     // uint256 _closingTime
            cap              // uint256 _cap
        );

        // Ожидаем завершения деплоя (важно для ethers v6)
        //if (mstCrowdsale.waitForDeployment) await mstCrowdsale.waitForDeployment();
        await mstCrowdsale.waitForDeployment();
    });

    it('should have crowdsale openTime', async function () {

        //assert(await mstCrowdsale.openingTime() > 0);
        expect(await mstCrowdsale.openingTime()).to.be.gt(0n);
    });

    it('should have crowdsale closingTime', async function () {
        expect(await mstCrowdsale.openingTime()).to.be.gt(0n);
    });

    it('should not hasClosed', async function () {
        expect(await mstCrowdsale.hasClosed()).to.equal(false);
    });

    it('should not isOpen', async function () {
        expect(await mstCrowdsale.isOpen()).to.be.equal(false);
    });

    it('should Open crowdsale', async function () {
        await time.increaseTo(await mstCrowdsale.openingTime());

        // 1. Узнаем время открытия из контракта
        const openingTime = await mstCrowdsale.openingTime();
        // 2. ПЕРЕМОТКА ВРЕМЕНИ: устанавливаем время сети на openingTime + 1 секунда
        await time.increaseTo(openingTime + 1n);
        // 3. Проверка (теперь должно быть true)
        expect(await mstCrowdsale.isOpen()).to.equal(true);
        expect(await mstCrowdsale.hasClosed()).to.be.equal(false);
    });
});

describe('as Crowdsale', async function () {
    let owner, user1, user2, other, wallet;
    let mstCrowdsale, mstToken;

    beforeEach(async function () {
        [owner, user1, user2, other, wallet] = await ethers.getSigners();

        // Деплой токена
        const MSTTokenFactory = await ethers.getContractFactory("MSTToken");
        mstToken = await MSTTokenFactory.deploy("MSTTest Token", "MST", 18);
        // В ethers v6 используем .target, в v5 — .address
        const tokenAddress = mstToken.target || mstToken.address;
        //const tokenAddress = await mstToken.getAddress();

        //Подготавливаем все 6 аргументов
        //например, 1000 токенов за 1 ETH
        const rate = 1000n;
        const walletAddress = wallet.address;
        //Время (текущее + 1 день, чтобы тест не упал из-за задержки блока)
        const openingTime = (await time.latest()) + time.duration.days(1);
        const closingTime = openingTime + time.duration.weeks(1);
        // Кап (максимальная цель), например 100 ETH
        const cap = ethers.parseEther("100");


        // Деплой Crowdsale (строго по списку аргументов)
        const Crowdsale = await ethers.getContractFactory("MSTCrowdsale");
        //console.log("Args:", rate, walletAddress, tokenAddress, openingTime, closingTime, cap);

        mstCrowdsale = await Crowdsale.deploy(
            rate,            // uint256 _rate
            walletAddress,  // address payable _wallet
            tokenAddress,    // ERC20 _token
            openingTime,     // uint256 _openingTime
            closingTime,     // uint256 _closingTime
            cap              // uint256 _cap
        );

        // Ожидаем завершения деплоя (важно для ethers v6)
        //if (mstCrowdsale.waitForDeployment) await mstCrowdsale.waitForDeployment();
        await mstCrowdsale.waitForDeployment();

        // Передаем владение токеном контракту краудсейла
        await mstToken.transferOwnership(await mstCrowdsale.getAddress());

    });

    it('should default to zero', async function () {
        expect(await mstCrowdsale.weiRaised()).to.be.equal(0n);
    });

    it('should open crowdsale', async function () {
        await time.increaseTo(await mstCrowdsale.openingTime());

        expect(await mstCrowdsale.isOpen()).to.be.equal(true);
        expect(await mstCrowdsale.hasClosed()).to.be.equal(false);

    });

    it('should mint MST when ETH received', async function () {
        const prevWalletBal = await ethers.provider.getBalance(wallet);

        // Перематываем время к открытию
        await time.increaseTo(BigInt(await mstCrowdsale.openingTime()) + BigInt(time.duration.days(1)));

        const value = ethers.parseEther("1");

        //Временный дебаг:
        //const tx = await mstCrowdsale.connect(user1).buyTokens(user1, { value: ethers.parseEther("1") });
        //await tx.wait(); // Если здесь упадет, вы увидите "Reason: ..."

        const mstBalance = 10n ** 21n;

        expect(await mstCrowdsale.weiRaised()).to.be.equal(0n);

        await mstCrowdsale.connect(user1).buyTokens(user1.address, {value: value});

        expect(await mstCrowdsale.weiRaised()).to.be.equal(value);

        //Получаем контракт токена, привязанный к краудсейлу
        const tokenAddress = await mstCrowdsale.token();
        //Получаем экземпляр контракта токена (нужно имя контракта, например "MSTToken")
        const mstToken = await ethers.getContractAt("MSTToken", tokenAddress);
        expect(await mstToken.balanceOf(user1.address)).to.be.equal(mstBalance);

        const currWalletBal = await ethers.provider.getBalance(wallet);

        expect(prevWalletBal + value).to.be.equal(currWalletBal);
    });
});

