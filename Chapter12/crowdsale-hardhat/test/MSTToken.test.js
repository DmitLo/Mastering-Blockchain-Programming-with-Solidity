import {expect} from "chai";
import pkg1 from "hardhat";
const {ethers} = pkg1;
describe('as ERC20Detailed', async function () { //Ok
    let mstToken;
    let owner, user1, user2, other;

    beforeEach(async function () {
        // Получаем аккаунты (Signers)
        [owner, user1, user2, other] = await ethers.getSigners();

        // Деплой контракта (в Ethers.js v6 + Hardhat)
        const MSTTokenFactory = await ethers.getContractFactory("MSTToken");
        mstToken = await MSTTokenFactory.deploy("MSTTest Token", "MST", 18);
        // Для Ethers v6 нужно дождаться деплоя: await mstToken.waitForDeployment();
    });
    it('should have token name', async function () { //OK
        expect(await mstToken.name()).to.be.equal("MSTTest Token");
    });

    it('should have token symbol', async function () { //OK
        expect(await mstToken.symbol()).to.be.equal("MST");
    });

    it('should have token decimals', async function () { //OK
        expect(await mstToken.decimals()).to.be.equal(18);
    });

    describe('as ERC20Mintable (Ownable)', function () { //Ok
        it('owner should be correct', async function () { //OK
            expect(await mstToken.owner()).to.equal(owner.address);
        });

        it('owner should be able to mint', async function () { //OK
            //Используем changeTokenBalance для удобства (фишка Hardhat Chai Matchers)
            await expect(mstToken.mint(user1.address, 100n))
                .to.changeTokenBalance(mstToken, user1, 100n);
        });
    });

    describe('as ERC20', async function () { //Ok
        beforeEach(async function () {
            //Деплой контракта (в Ethers.js v6 + Hardhat)
            const MSTTokenFactory = await ethers.getContractFactory("MSTToken");
            mstToken = await MSTTokenFactory.deploy("MSTTest Token", "MST", 18);
            await mstToken.mint(user1, 1000n);
        });

        it('should return totalSupply', async function () { //OK
            //assert(await mstToken.totalSupply(), 1000);
            expect(await mstToken.totalSupply()).to.be.equal(1000n);
        });

        it('should return balanceOf', async function () { //OK
            //Было (неверно для Ethers/Hardhat):
            //assert(await mstToken.balanceOf(user1), 0);
            //Стало (правильно):ess);
            expect(await mstToken.balanceOf(owner.address)).to.equal(0n); // 0n — это BigInt в JS
            expect(await mstToken.balanceOf(user1.address)).to.equal(1000n); // 0n — это BigInt в JS
            expect(await mstToken.balanceOf(user2.address)).to.equal(0n); // 0n — это BigInt в JS
            expect(await mstToken.balanceOf(other.address)).to.equal(0n); // 0n — это BigInt в JS
        });


        it('should transfer', async function () { //OK
            //Если нужно отправить от user1
            await mstToken.connect(user1).transfer(user2.address, 500n);
            expect(await mstToken.balanceOf(user1.address)).to.equal(500n); // 0n — это BigInt в JS
            expect(await mstToken.balanceOf(user2.address)).to.equal(500n); // 0n — это BigInt в JS
        });

        it('should fail transfer', async function () { //OK
            //Проверяем, что транзакция отклонена (reverted)
            await expect(
                mstToken.connect(owner).transfer(user2.address, 500n)
            ).to.be.reverted;
            expect(await mstToken.balanceOf(owner.address)).to.equal(0n); // 0n — это BigInt в JS
            expect(await mstToken.balanceOf(user1.address)).to.equal(1000n); // 0n — это BigInt в JS
            expect(await mstToken.balanceOf(user2.address)).to.equal(0n); // 0n — это BigInt в JS
            expect(await mstToken.balanceOf(other.address)).to.equal(0n); // 0n — это BigInt в JS
            // Если вы хотите проверить конкретную причину ошибки (require message):
            // .to.be.revertedWith("ERC20: transfer amount exceeds balance");
        });

        it('should approve', async function () { //OK
            //Проверка нуля
            expect(await mstToken.allowance(user1.address, user2.address)).to.equal(0n);
            //от имени user1
            await mstToken.connect(user1).approve(user2.address, 500n);
            //Проверка балансов и лимита
            expect(await mstToken.balanceOf(user1.address)).to.equal(1000n);
            expect(await mstToken.balanceOf(user2.address)).to.equal(0n);
            expect(await mstToken.allowance(user1.address, user2.address)).to.equal(500n);
        });

        it('should return allowance', async function () { //OK
            //Проверяем, что лимит равен 0, используем 0n для BigInt
            expect(await mstToken.allowance(user1.address, user2.address)).to.equal(0n);
            //user1 одобряет трату для user2, вместо {from: ...} используем .connect()
            await mstToken.connect(user1).approve(user2.address, 1000n);
            //Проверяем балансы и новый лимит
            expect(await mstToken.balanceOf(user1.address)).to.equal(1000n);
            expect(await mstToken.balanceOf(user2.address)).to.equal(0n);
            expect(await mstToken.allowance(user1.address, user2.address)).to.equal(1000n);
        });

        it('should transferFrom', async function () { //OK
            // 1. Проверяем балансы и новый лимит
            expect(await mstToken.balanceOf(user1.address)).to.equal(1000n);
            expect(await mstToken.balanceOf(user2.address)).to.equal(0n);
            expect(await mstToken.balanceOf(other.address)).to.equal(0n);
            expect(await mstToken.allowance(user1.address, user2.address)).to.equal(0n);
            // от имени user1
            await mstToken.connect(user1).approve(user2.address, 500n);

            // 2. Проверяем балансы и новый лимит
            expect(await mstToken.balanceOf(user1.address)).to.equal(1000n);
            expect(await mstToken.balanceOf(user2.address)).to.equal(0n);
            expect(await mstToken.balanceOf(other.address)).to.equal(0n);
            expect(await mstToken.allowance(user1.address, user2.address)).to.equal(500n);

            await expect(
                mstToken.connect(user2).transferFrom(user1.address, other.address, 250n)
            ).to.emit(mstToken, "Transfer")
                .withArgs(user1.address, other.address, 250n);

            //Проверяем балансы и новый лимит
            expect(await mstToken.balanceOf(user1.address)).to.equal(750n);
            expect(await mstToken.balanceOf(user2.address)).to.equal(0n);
            expect(await mstToken.balanceOf(other.address)).to.equal(250n);
            expect(await mstToken.allowance(user1.address, user2.address)).to.equal(250n);
        });

        it('should increaseAllowance', async function () { //OK
            expect(await mstToken.balanceOf(user1.address)).to.equal(1000n);
            expect(await mstToken.balanceOf(user2.address)).to.equal(0n);
            expect(await mstToken.balanceOf(other.address)).to.equal(0n);
            // user1 и user2 — это объекты Signer или строки-адреса
            expect(await mstToken.allowance(user1.address, user2.address)).to.equal(0n);

            await mstToken.connect(user1).approve(user2.address, 500n);

            expect(await mstToken.balanceOf(user1.address)).to.equal(1000n);
            expect(await mstToken.balanceOf(user2.address)).to.equal(0n);
            expect(await mstToken.balanceOf(other.address)).to.equal(0n);
            expect(await mstToken.allowance(user1.address, user2.address)).to.be.equal(500n);

            mstToken.connect(user1).increaseAllowance(user2.address, 250n);

            expect(await mstToken.balanceOf(user1.address)).to.equal(1000n);
            expect(await mstToken.balanceOf(user2.address)).to.equal(0n);
            expect(await mstToken.balanceOf(other.address)).to.equal(0n);
            expect(await mstToken.allowance(user1.address, user2.address)).to.be.equal(750n);
        });

        it('should decreaseAllowance', async function () { //Ok
            expect(await mstToken.balanceOf(user1.address)).to.equal(1000n);
            expect(await mstToken.balanceOf(user2.address)).to.equal(0n);
            expect(await mstToken.balanceOf(other.address)).to.equal(0n);
            // user1 и user2 — это объекты Signer или строки-адреса
            expect(await mstToken.allowance(user1.address, user2.address)).to.equal(0n);

            expect(await mstToken.connect(user1).approve(user2.address, 500n));

            expect(await mstToken.balanceOf(user1.address)).to.equal(1000n);
            expect(await mstToken.balanceOf(user2.address)).to.equal(0n);
            expect(await mstToken.balanceOf(other.address)).to.equal(0n);
            expect(await mstToken.allowance(user1.address, user2.address)).to.be.equal(500n);

            await mstToken.connect(user1).decreaseAllowance(user2.address, 250n);

            expect(await mstToken.balanceOf(user1.address)).to.equal(1000n);
            expect(await mstToken.balanceOf(user2.address)).to.equal(0n);
            expect(await mstToken.balanceOf(other.address)).to.equal(0n);
            expect(await mstToken.allowance(user1.address, user2.address)).to.be.equal(250n);
        });

    });

    describe('as ERC20Pausable', async function () { //Ok
        beforeEach(async function () {
            const MSTTokenFactory = await ethers.getContractFactory("MSTToken");
            // Деплой контракта (в Ethers.js v6 + Hardhat)
            mstToken = await MSTTokenFactory.deploy("MSTTest Token", "MST", 18);

            await mstToken.mint(user1, 1000n);
        });

        it('should be unpaused by default', async function () { //OK
            expect(await mstToken.paused()).to.be.equal(false);
        });

        it('should pause', async function () {  //OK
            expect(await mstToken.paused()).to.be.equal(false);
            await mstToken.pause();
            expect(await mstToken.paused()).to.be.equal(true);

        });

        it('should unpause', async function () { //OK
            expect(await mstToken.paused()).to.be.equal(false);
            await mstToken.pause();
            expect(await mstToken.paused()).to.be.equal(true);
            await mstToken.unpause();
            expect(await mstToken.paused()).to.be.equal(false);
        });

        it('should not allow transfer when paused', async function () { //OK
            expect(await mstToken.paused()).to.be.equal(false);
            await mstToken.pause();
            expect(await mstToken.paused()).to.be.equal(true);

            await expect(
                mstToken.connect(user1).transfer(user2.address, 100n)
            ).to.be.reverted;

            expect(await mstToken.balanceOf(user1.address)).to.be.equal(1000n);
            expect(await mstToken.balanceOf(user2.address)).to.be.equal(0n);
        });

        it('should not allow transferFrom when paused', async function () { //OK
            expect(await mstToken.allowance(user1.address, user2.address)).to.be.equal(0n);
            await mstToken.connect(user1).approve(user2.address, 500n);
            expect(await mstToken.allowance(user1.address, user2.address)).to.be.equal(500n);

            expect(await mstToken.paused()).to.be.equal(false);
            await mstToken.pause();
            expect(await mstToken.paused()).to.be.equal(true);

            await expect(
                mstToken.connect(user2).transferFrom(user1.address, user2.address, 100n)
            ).to.be.reverted;

            expect(await mstToken.allowance(user1.address, user2.address)).to.be.equal(500n);
            expect(await mstToken.balanceOf(user1.address)).to.be.equal(1000n);
            expect(await mstToken.balanceOf(user2.address)).to.be.equal(0n);
        });

        it('should not allow approve when paused', async function () { //OK
            expect(await mstToken.paused()).to.be.equal(false);
            await mstToken.pause();
            expect(await mstToken.paused()).to.be.equal(true);
            expect(await mstToken.allowance(user1.address, user2.address)).to.be.equal(0n);

            await expect(
                mstToken.connect(user1).approve(user2, 500)
            ).to.be.reverted;
            expect(await mstToken.allowance(user1.address, user2.address)).to.be.equal(0n);

        });

        it('should not allow increaseAllowance when paused', async function () { //OK
            expect(await mstToken.paused()).to.be.equal(false);
            await mstToken.pause();
            expect(await mstToken.paused()).to.be.equal(true);
            expect(await mstToken.allowance(user1.address, user2.address)).to.be.equal(0n)

            await expect(
                mstToken.connect(user1).increaseAllowance(user2, 500)
            ).to.be.reverted;
            expect(await mstToken.allowance(user1.address, user2.address)).to.be.equal(0n)
        });

        it('should not allow decreaseAllowance when paused', async function () { //OK
            expect(await mstToken.paused()).to.be.equal(false);
            await mstToken.pause();
            expect(await mstToken.paused()).to.be.equal(true);
            expect(await mstToken.allowance(user1.address, user2.address)).to.be.equal(0n)

            await expect(
                mstToken.connect(user1).decreaseAllowance(user2, 500)
            ).to.be.reverted;
            expect(await mstToken.allowance(user1.address, user2.address)).to.be.equal(0n)
        });
    });

    describe('as ERC20Burnable', async function () { //Ok
        beforeEach(async function () {
            const MSTTokenFactory = await ethers.getContractFactory("MSTToken");
            mstToken = await MSTTokenFactory.deploy("MSTTest Token", "MST", 18);

            await mstToken.mint(user1, 1000n);
        });

        it('should burn', async function () { //OK
            expect(await mstToken.balanceOf(user1.address)).to.be.equal(1000n);
            expect(await mstToken.totalSupply()).to.be.equal(1000n);

            await mstToken.connect(user1).burn(100n);
            expect(await mstToken.balanceOf(user1.address)).to.be.equal(900n);
            expect(await mstToken.totalSupply()).to.be.equal(900n);
        });

        it('should burnFrom', async function () { //OK
            expect(await mstToken.balanceOf(user1.address)).to.be.equal(1000n);
            expect(await mstToken.balanceOf(user2.address)).to.be.equal(0n);
            expect(await mstToken.allowance(user1.address, user2.address)).to.be.equal(0n);
            expect(await mstToken.totalSupply()).to.be.equal(1000n);

            await mstToken.connect(user1).approve(user2.address, 200n);
            expect(await mstToken.allowance(user1.address, user2.address)).to.be.equal(200n);
            await mstToken.connect(user2).burnFrom(user1.address, 100n);

            expect(await mstToken.balanceOf(user1.address)).to.be.equal(900n);
            expect(await mstToken.balanceOf(user2.address)).to.be.equal(0n);
            expect(await mstToken.allowance(user1.address, user2.address)).to.be.equal(100n);
            expect(await mstToken.totalSupply()).to.be.equal(900n);
        });
    });
});




