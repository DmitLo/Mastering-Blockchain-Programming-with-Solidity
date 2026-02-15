/** @type {import('@openzeppelin/truffle-upgrades').deployProxy} */
//const { deployProxy } = require(`@openzeppelin/truffle-upgrades`);
import { deployProxy } from '@openzeppelin/truffle-upgrades';
const StableToken = artifacts.require('StableToken');

module.exports = async function (deployer, network, account) {
    const instance = await deployProxy(StableToken, [42], { deployer, initializer: 'initialize' });
    console.log('Proxy deployed at:', instance.address);
};