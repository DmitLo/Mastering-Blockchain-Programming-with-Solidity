// require("@nomicfoundation/hardhat-toolbox");
//
// /** @type import('hardhat/config').HardhatUserConfig */
// module.exports = {
//   solidity: "0.8.22",
// };

// module.exports = {
//     networks: {
//         sepolia: {
//             url: "https://sepolia.infura.io",
//             accounts: {
//                 mnemonic: "your mnemonic phrase here ...",
//                 path: "m/44'/60'/0'/0",
//                 initialIndex: 0,
//                 count: 10,
//             },
//         },
//     },
// };

// const PRIVATE_KEY = "0xabc123...";

// module.exports = {
//     networks: {
//         mainnet: {
//             url: `https://mainnet.infura.io`,
//             accounts: [PRIVATE_KEY],
//         },
//     },
// };

// hardhat.config.cjs
require("@nomicfoundation/hardhat-toolbox");

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
    solidity: {
        version: "0.8.22", // Укажите версию вашего контракта
        settings: {
            optimizer: {
                enabled: true,
                runs: 200
            },
            // Для совместимости с Ganache 2.7.1 (London)
            //evmVersion: "london"
            evmVersion: "paris"
        }
    },
    networks: {

        // Настройка для подключения к Ganache UI
        // ganache: {
        //   url: "http://127.0.0.1:7545",
        //   accounts: [
        //     // Вставьте приватный ключ из Ganache (Account 0)
        //     "0xYOUR_PRIVATE_KEY_HERE"
        //   ]
        // }

        // Настройка для подключения к Hardhat Node
        localhost: {
            url: "http://127.0.0.1:8545"
        }

    }
};

