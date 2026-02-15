import pkg from 'hardhat';
const { ethers } = pkg;

async function main() {
    // Получаем контракт через ethers
    const Migrations = await ethers.getContractFactory("Migrations");

    console.log("Deploying Migrations...");

    // Запускаем развертывание
    const migrations = await Migrations.deploy();

    // Ждем завершения транзакции
    await migrations.waitForDeployment();

    console.log(`Migrations deployed to: ${await migrations.getAddress()}`);
}

// Запуск скрипта с обработкой ошибок
main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
